/** Catálogo de matérias e assuntos: base do ENEM (igual para todos) + itens do mentor. */
import { supabase } from '../../lib/supabase'
import { fail, me } from './base'
import type { CatalogSubject, SubjectArea } from '../types'

interface SubjectRow { id: string; mentor_id: string | null; name: string; area: SubjectArea; position: number; archived_at: string | null }
interface TopicRow { id: string; subject_id: string; mentor_id: string | null; name: string; position: number; archived_at: string | null }

/**
 * Catálogo visível para quem está conectado (as regras do banco escolhem as linhas):
 * o mentor vê o base + o dele; o aluno vê o base + o do mentor dele.
 * `hidden` só existe para o mentor (o que ele escondeu do catálogo-base).
 */
export async function getCatalog(): Promise<CatalogSubject[]> {
  const [subjects, topics, hidden] = await Promise.all([
    supabase.from('subjects').select('id, mentor_id, name, area, position, archived_at').order('position').order('name'),
    supabase.from('topics').select('id, subject_id, mentor_id, name, position, archived_at').order('position').order('name'),
    supabase.from('catalog_hidden').select('subject_id, topic_id'),
  ])
  fail(subjects.error)
  fail(topics.error)
  // Alunos não leem catalog_hidden; para eles a lista vem vazia (sem erro).
  const hiddenIds = new Set((hidden.data ?? []).map((h) => (h.subject_id ?? h.topic_id) as string))
  const topicRows = (topics.data ?? []) as TopicRow[]
  // Base primeiro, itens do mentor depois (dentro de cada matéria).
  const byOwner = (a: { mentor_id: string | null }, b: { mentor_id: string | null }) => Number(!!a.mentor_id) - Number(!!b.mentor_id)
  return ((subjects.data ?? []) as SubjectRow[]).sort(byOwner).map((s) => ({
    id: s.id,
    name: s.name,
    area: s.area,
    own: !!s.mentor_id,
    hidden: hiddenIds.has(s.id),
    archived: !!s.archived_at,
    topics: topicRows
      .filter((t) => t.subject_id === s.id)
      .sort(byOwner)
      .map((t) => ({ id: t.id, subjectId: s.id, name: t.name, own: !!t.mentor_id, hidden: hiddenIds.has(t.id), archived: !!t.archived_at })),
  }))
}

/** Mensagem humana para nome repetido. */
function failCatalog(error: { message: string } | null) {
  if (error?.message.includes('nome_unico')) throw new Error('Já existe um item com esse nome.')
  fail(error)
}

export async function createSubject(name: string, area: SubjectArea): Promise<string> {
  const uid = await me()
  const { data, error } = await supabase.from('subjects').insert({ mentor_id: uid, name: name.trim(), area, position: 100 }).select('id').single()
  failCatalog(error)
  return data!.id
}

export async function createTopic(subjectId: string, name: string): Promise<string> {
  const uid = await me()
  const { data, error } = await supabase.from('topics').insert({ subject_id: subjectId, mentor_id: uid, name: name.trim(), position: 100 }).select('id').single()
  failCatalog(error)
  return data!.id
}

export async function renameCatalogItem(kind: 'subject' | 'topic', id: string, name: string): Promise<void> {
  const { error } = await supabase.from(kind === 'subject' ? 'subjects' : 'topics').update({ name: name.trim() }).eq('id', id)
  failCatalog(error)
}

/** Esconde ou mostra um item do catálogo-base (só para este mentor). */
export async function setCatalogHidden(kind: 'subject' | 'topic', id: string, hidden: boolean): Promise<void> {
  const uid = await me()
  const col = kind === 'subject' ? 'subject_id' : 'topic_id'
  const { error } = hidden
    ? await supabase.from('catalog_hidden').insert({ mentor_id: uid, [col]: id })
    : await supabase.from('catalog_hidden').delete().eq('mentor_id', uid).eq(col, id)
  fail(error)
}

/** Arquiva ou reativa um item próprio. Arquivar não apaga: metas e listas antigas continuam ligadas a ele. */
export async function setCatalogArchived(kind: 'subject' | 'topic', id: string, archived: boolean): Promise<void> {
  const { error } = await supabase
    .from(kind === 'subject' ? 'subjects' : 'topics')
    .update({ archived_at: archived ? new Date().toISOString() : null })
    .eq('id', id)
  fail(error)
}
