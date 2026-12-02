/** Funções de apoio sobre o catálogo de matérias e assuntos (sem acesso a dados). */
import type { CatalogSubject, CatalogTopic, SubjectArea } from './types'

export const AREA_LABEL: Record<SubjectArea, string> = {
  linguagens: 'Linguagens',
  matematica: 'Matemática',
  natureza: 'Ciências da Natureza',
  humanas: 'Ciências Humanas',
  redacao: 'Redação',
  outra: 'Outras',
}
export const AREA_ORDER: SubjectArea[] = ['matematica', 'natureza', 'linguagens', 'humanas', 'redacao', 'outra']

/** Compara nomes sem diferenciar acentos e maiúsculas ("química" = "Quimica"). */
export const sameName = (a: string, b: string) => normalizeName(a) === normalizeName(b)
export const normalizeName = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase()

/** Itens em uso: sem os escondidos e os arquivados. */
export const activeSubjects = (c: CatalogSubject[]) => c.filter((s) => !s.hidden && !s.archived)
export const activeTopics = (s: CatalogSubject) => s.topics.filter((t) => !t.hidden && !t.archived)

/** Acha a matéria pelo nome (para ligar textos digitados ao catálogo). */
export function findSubject(c: CatalogSubject[], name: string): CatalogSubject | undefined {
  return name.trim() ? c.find((s) => sameName(s.name, name)) : undefined
}

export function findTopic(s: CatalogSubject | undefined, name: string): CatalogTopic | undefined {
  return s && name.trim() ? s.topics.find((t) => sameName(t.name, name)) : undefined
}

/** Matérias agrupadas por área do ENEM, na ordem da prova. */
export function groupByArea(c: CatalogSubject[]) {
  return AREA_ORDER.map((area) => ({ area, label: AREA_LABEL[area], subjects: c.filter((s) => s.area === area) })).filter((g) => g.subjects.length)
}
