/**
 * Listas de questões do mentor: criar, montar, gabarito e imagens.
 * O gabarito vive em `answer_keys`, que só o mentor lê (o aluno nunca recebe).
 */
import { supabase } from '../../lib/supabase'
import { compressImage } from '../../lib/images'
import { fail, me } from './base'
import type { Alternative, ExerciseList, ListEditorData, ListQuestion, ListSummary, Question, QuestionKind } from '../types'

export const IMAGE_BUCKET = 'questoes'

interface ListRow {
  id: string
  title: string
  subject_id: string | null
  topic_id: string | null
  instructions: string
  source_material_id: string | null
  source_note: string | null
  created_at: string
  archived_at: string | null
}
const LIST_COLS = 'id, title, subject_id, topic_id, instructions, source_material_id, source_note, created_at, archived_at'
const toList = (r: ListRow): ExerciseList => ({
  id: r.id,
  title: r.title,
  subjectId: r.subject_id,
  topicId: r.topic_id,
  instructions: r.instructions ?? '',
  sourceMaterialId: r.source_material_id,
  sourceNote: r.source_note,
  createdAt: r.created_at,
  archived: !!r.archived_at,
})

export interface QuestionRow {
  id: string
  kind: QuestionKind
  alt_count: number
  statement: string | null
  alternatives: Alternative[] | null
  image_paths: string[] | null
  subject_id: string | null
  topic_id: string | null
  difficulty: 1 | 2 | 3 | null
  source: string | null
  notes: string | null
  origin: Question['origin']
  review_status: Question['reviewStatus']
}
export const QUESTION_COLS = 'id, kind, alt_count, statement, alternatives, image_paths, subject_id, topic_id, difficulty, source, notes, origin, review_status'
export const toQuestion = (r: QuestionRow, urls: Record<string, string> = {}): Question => ({
  id: r.id,
  kind: r.kind,
  altCount: r.alt_count,
  statement: r.statement,
  alternatives: r.alternatives,
  imagePaths: r.image_paths ?? [],
  imageUrls: (r.image_paths ?? []).map((p) => urls[p] ?? ''),
  subjectId: r.subject_id,
  topicId: r.topic_id,
  difficulty: r.difficulty,
  source: r.source,
  notes: r.notes,
  origin: r.origin,
  reviewStatus: r.review_status,
})

/** Endereços temporários (1 hora) das imagens das questões. */
export async function questionImageUrls(paths: string[]): Promise<Record<string, string>> {
  const unique = [...new Set(paths)]
  if (!unique.length) return {}
  const { data } = await supabase.storage.from(IMAGE_BUCKET).createSignedUrls(unique, 3600)
  return Object.fromEntries((data ?? []).filter((d) => d.signedUrl && d.path).map((d) => [d.path as string, d.signedUrl as string]))
}

/* =========================================================
   Listas
   ========================================================= */

export async function listExerciseLists(): Promise<ListSummary[]> {
  const uid = await me()
  const [lists, items, keys, assigns] = await Promise.all([
    supabase.from('exercise_lists').select(LIST_COLS).eq('mentor_id', uid).order('created_at', { ascending: false }),
    supabase.from('list_questions').select('list_id, question_id'),
    supabase.from('answer_keys').select('question_id').eq('mentor_id', uid),
    supabase.from('list_assignments').select('list_id, canceled_at').eq('mentor_id', uid),
  ])
  for (const r of [lists, items, keys, assigns]) fail(r.error)
  const withKey = new Set((keys.data ?? []).map((k) => k.question_id as string))
  const itemRows = (items.data ?? []) as Array<{ list_id: string; question_id: string }>
  const assignRows = (assigns.data ?? []) as Array<{ list_id: string; canceled_at: string | null }>
  return ((lists.data ?? []) as ListRow[]).map((r) => {
    const mine = itemRows.filter((i) => i.list_id === r.id)
    return {
      ...toList(r),
      questionCount: mine.length,
      keyCount: mine.filter((i) => withKey.has(i.question_id)).length,
      assignedCount: assignRows.filter((a) => a.list_id === r.id && !a.canceled_at).length,
    }
  })
}

export interface ListInput {
  title: string
  subjectId: string | null
  topicId: string | null
  instructions: string
  sourceMaterialId: string | null
  sourceNote: string | null
}

const listRow = (l: ListInput) => ({
  title: l.title.trim(),
  subject_id: l.subjectId,
  topic_id: l.topicId,
  instructions: l.instructions.trim(),
  source_material_id: l.sourceMaterialId,
  source_note: l.sourceNote?.trim() || null,
})

export async function createExerciseList(input: ListInput): Promise<string> {
  const uid = await me()
  const { data, error } = await supabase.from('exercise_lists').insert({ mentor_id: uid, ...listRow(input) }).select('id').single()
  fail(error)
  return data!.id
}

export async function updateExerciseList(id: string, input: ListInput): Promise<void> {
  const { error } = await supabase.from('exercise_lists').update(listRow(input)).eq('id', id)
  fail(error)
}

export async function setListArchived(id: string, archived: boolean): Promise<void> {
  const { error } = await supabase.from('exercise_lists').update({ archived_at: archived ? new Date().toISOString() : null }).eq('id', id)
  fail(error)
}

/** Tudo o que o editor da lista precisa: dados, questões em ordem com gabarito e se já foi respondida. */
export async function getListEditor(id: string): Promise<ListEditorData | null> {
  const uid = await me()
  const [list, items, assigns, mats] = await Promise.all([
    supabase.from('exercise_lists').select(LIST_COLS).eq('id', id).maybeSingle(),
    supabase.from('list_questions').select('question_id, position, label').eq('list_id', id).order('position'),
    supabase.from('list_assignments').select('id').eq('list_id', id),
    supabase.from('materials').select('id, title, kind, url').eq('mentor_id', uid).order('created_at', { ascending: false }),
  ])
  for (const r of [list, items, assigns, mats]) fail(r.error)
  if (!list.data) return null

  const itemRows = (items.data ?? []) as Array<{ question_id: string; position: number; label: string }>
  const ids = itemRows.map((i) => i.question_id)
  const assignIds = (assigns.data ?? []).map((a) => a.id as string)
  const [qs, ks, atts] = await Promise.all([
    ids.length ? supabase.from('questions').select(QUESTION_COLS).in('id', ids) : Promise.resolve({ data: [], error: null }),
    ids.length ? supabase.from('answer_keys').select('question_id, answer, annulled').in('question_id', ids) : Promise.resolve({ data: [], error: null }),
    assignIds.length ? supabase.from('attempts').select('id').in('assignment_id', assignIds).limit(1) : Promise.resolve({ data: [], error: null }),
  ])
  for (const r of [qs, ks, atts]) fail(r.error)
  const qRows = (qs.data ?? []) as QuestionRow[]
  const urls = await questionImageUrls(qRows.flatMap((q) => q.image_paths ?? []))
  const keyBy = new Map(((ks.data ?? []) as Array<{ question_id: string; answer: string; annulled: boolean }>).map((k) => [k.question_id, k]))
  const questions: ListQuestion[] = itemRows.flatMap((i) => {
    const q = qRows.find((x) => x.id === i.question_id)
    if (!q) return []
    const k = keyBy.get(q.id)
    return [{ ...toQuestion(q, urls), label: i.label, position: i.position, answer: k?.answer ?? null, annulled: k?.annulled ?? false }]
  })
  return {
    list: toList(list.data as ListRow),
    questions,
    locked: (atts.data ?? []).length > 0,
    materials: ((mats.data ?? []) as Array<{ id: string; title: string; kind: 'pdf' | 'link'; url: string | null }>).map((m) => ({ ...m, url: m.url ?? '' })),
  }
}

/* =========================================================
   Questões
   ========================================================= */

/**
 * Acrescenta questões "só gabarito" numeradas em sequência (para listas de livro ou apostila).
 * Herdam a matéria e o assunto da lista; o mentor ajusta por questão ou por bloco depois.
 */
export async function addKeyOnlyQuestions(
  list: ExerciseList,
  opts: { count: number; kind: QuestionKind; altCount: number; firstLabel: number; firstPosition: number },
): Promise<void> {
  const uid = await me()
  const rows = Array.from({ length: opts.count }, () => ({
    mentor_id: uid,
    kind: opts.kind,
    alt_count: opts.kind === 'certo_errado' ? 2 : opts.altCount,
    subject_id: list.subjectId,
    topic_id: list.topicId,
    origin: 'gabarito',
  }))
  const { data, error } = await supabase.from('questions').insert(rows).select('id')
  fail(error)
  const created = (data ?? []) as Array<{ id: string }>
  const { error: e2 } = await supabase.from('list_questions').insert(
    created.map((q, i) => ({ list_id: list.id, question_id: q.id, position: opts.firstPosition + i, label: String(opts.firstLabel + i) })),
  )
  if (e2) await supabase.from('questions').delete().in('id', created.map((q) => q.id))
  fail(e2)
}

export interface QuestionInput {
  kind: QuestionKind
  altCount: number
  statement: string
  alternatives: Alternative[]
  imagePaths: string[]
  subjectId: string | null
  topicId: string | null
  difficulty: 1 | 2 | 3 | null
  source: string
  notes: string
}

const questionRow = (q: QuestionInput) => ({
  kind: q.kind,
  alt_count: q.kind === 'certo_errado' ? 2 : q.altCount,
  statement: q.statement.trim() || null,
  alternatives: q.alternatives.some((a) => a.text.trim()) ? q.alternatives.map((a) => ({ letter: a.letter, text: a.text.trim() })) : null,
  image_paths: q.imagePaths,
  subject_id: q.subjectId,
  topic_id: q.topicId,
  difficulty: q.difficulty,
  source: q.source.trim() || null,
  notes: q.notes.trim() || null,
})

/** Cria uma questão completa e já coloca no fim da lista. */
export async function addQuestionToList(listId: string, q: QuestionInput, label: string, position: number, answer: string | null): Promise<string> {
  const uid = await me()
  const { data, error } = await supabase.from('questions').insert({ mentor_id: uid, origin: 'manual', ...questionRow(q) }).select('id').single()
  fail(error)
  const id = data!.id as string
  const { error: e2 } = await supabase.from('list_questions').insert({ list_id: listId, question_id: id, position, label })
  if (e2) await supabase.from('questions').delete().eq('id', id)
  fail(e2)
  if (answer) await setAnswer(id, answer, false)
  return id
}

export async function updateQuestion(id: string, q: QuestionInput): Promise<void> {
  const { error } = await supabase.from('questions').update(questionRow(q)).eq('id', id)
  if (error?.message.includes('já foi respondida')) throw new Error(error.message)
  fail(error)
}

/** Matéria e assunto de várias questões de uma vez (ex.: "da 1 à 10: Kc"). */
export async function setQuestionsTopic(ids: string[], subjectId: string | null, topicId: string | null): Promise<void> {
  const { error } = await supabase.from('questions').update({ subject_id: subjectId, topic_id: topicId }).in('id', ids)
  fail(error)
}

/** Tira a questão da lista. Se ela era "só gabarito" e não está em outra lista, sai do banco também. */
export async function removeQuestionFromList(listId: string, q: ListQuestion): Promise<void> {
  const { error } = await supabase.from('list_questions').delete().eq('list_id', listId).eq('question_id', q.id)
  if (error?.message.includes('já foi respondida')) throw new Error('Esta lista já foi respondida. Para mudar as questões, crie uma lista nova.')
  fail(error)
  if (q.origin === 'gabarito') {
    // Se estiver em outra lista o banco recusa a exclusão, e tudo bem.
    await supabase.from('questions').delete().eq('id', q.id)
  }
}

/**
 * Grava (ou apaga) a resposta do gabarito. Anulada pode ficar sem letra. Se alguém já respondeu a questão,
 * recorrige essas respostas e devolve quantas mudaram de resultado.
 */
export async function setAnswer(questionId: string, answer: string | null, annulled: boolean): Promise<number> {
  const uid = await me()
  if (!answer && !annulled) {
    fail((await supabase.from('answer_keys').delete().eq('question_id', questionId)).error)
  } else {
    const { error } = await supabase.from('answer_keys').upsert({ question_id: questionId, mentor_id: uid, answer, annulled })
    if (error && !error.message.includes('row-level')) throw new Error(error.message)
    fail(error)
  }
  const { data, error } = await supabase.rpc('recorrect_question', { p_question: questionId })
  fail(error)
  return (data as number) ?? 0
}

/** Aplica um gabarito colado: grava cada resposta nas questões com o mesmo número. */
export async function applyAnswerKey(questions: ListQuestion[], entries: Array<{ label: string; answer: string | null; annulled: boolean }>): Promise<number> {
  let recorrected = 0
  for (const e of entries) {
    const q = questions.find((x) => x.label === e.label)
    if (!q) continue
    // Anulada mantém a letra que já existia (se houver); nunca inventa uma.
    recorrected += await setAnswer(q.id, e.annulled ? q.answer : e.answer, e.annulled)
  }
  return recorrected
}

/* =========================================================
   Imagens
   ========================================================= */

export async function uploadQuestionImage(file: File): Promise<{ path: string; url: string }> {
  const uid = await me()
  const blob = await compressImage(file)
  const path = `${uid}/${crypto.randomUUID()}.webp`
  const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, blob, { contentType: 'image/webp' })
  if (error) throw new Error('Não foi possível enviar a imagem. Tente de novo.')
  const urls = await questionImageUrls([path])
  return { path, url: urls[path] ?? URL.createObjectURL(blob) }
}
