/** Funções de apoio sobre listas, questões e gabaritos (sem acesso a dados). */

import type { QuestionKind } from './types'
export type { QuestionKind }

/** Letras possíveis de uma questão: A–E (até altCount) ou C/E. */
export function lettersFor(kind: QuestionKind, altCount: number): string[] {
  if (kind === 'certo_errado') return ['C', 'E']
  return 'ABCDE'.slice(0, Math.min(5, Math.max(2, altCount))).split('')
}

export interface KeyEntry {
  label: string
  /** null = anulada */
  answer: string | null
  annulled: boolean
}

export interface ParsedKey {
  entries: KeyEntry[]
  /** Pedaços que não deu para entender, com o motivo, para o mentor corrigir. */
  problems: string[]
}

const ANNUL = /^(x|anulada|anul|\*|-)$/i

/**
 * Lê um gabarito colado como texto. Aceita:
 *   "1A 2C 3D", "1-A, 2-C", "01) b; 02) e", "Q1: C", "1. anulada"
 *   ou só as letras em sequência: "ACDBE" / "A C D B E" (numera a partir de `start`).
 * Nunca adivinha: o que não for claro vira um "problema" para o mentor conferir.
 */
export function parseAnswerKey(text: string, kind: QuestionKind, altCount = 5, start = 1): ParsedKey {
  const valid = new Set(lettersFor(kind, altCount))
  const clean = text.replace(/\r/g, '').trim()
  const problems: string[] = []
  const entries: KeyEntry[] = []
  if (!clean) return { entries, problems }

  const numbered = /\d/.test(clean)
  if (!numbered) {
    // Só letras: "ACDBE" ou "A C D B E"
    const letters = clean.replace(/[\s,;.|/]+/g, '').toUpperCase().split('')
    letters.forEach((l, i) => {
      const label = String(start + i)
      if (l === 'X' || l === '*') entries.push({ label, answer: null, annulled: true })
      else if (valid.has(l)) entries.push({ label, answer: l, annulled: false })
      else problems.push(`Posição ${label}: “${l}” não é uma resposta válida (${[...valid].join(', ')}).`)
    })
    return { entries, problems }
  }

  // Pares número + resposta, em qualquer separação
  const re = /(?:q(?:uest[aã]o)?\s*)?(\d{1,3})\s*[).:\-–—=]?\s*([a-z]+|\*|-(?!\d))/gi
  const seen = new Map<string, number>()
  let m: RegExpExecArray | null
  let consumed = ''
  while ((m = re.exec(clean))) {
    consumed += m[0]
    const label = String(Number(m[1]))
    const raw = m[2]
    if (seen.has(label)) {
      problems.push(`A questão ${label} aparece mais de uma vez. Confira o gabarito.`)
      continue
    }
    seen.set(label, entries.length)
    if (ANNUL.test(raw)) entries.push({ label, answer: null, annulled: true })
    else if (raw.length === 1 && valid.has(raw.toUpperCase())) entries.push({ label, answer: raw.toUpperCase(), annulled: false })
    else problems.push(`Questão ${label}: “${raw}” não é uma resposta válida (${[...valid].join(', ')}).`)
  }
  // Números soltos sem resposta (ex.: "7" no fim)
  const leftovers = clean.replace(re, ' ').match(/\b\d{1,3}\b/g)
  if (leftovers) for (const n of leftovers) problems.push(`Questão ${Number(n)}: faltou a resposta.`)
  if (!entries.length && !problems.length) problems.push('Não encontrei nenhuma resposta. Use o formato “1A 2C 3D”.')
  return { entries: entries.sort((a, b) => Number(a.label) - Number(b.label)), problems }
}

/** Próximo número de questão da lista (rótulos numéricos). */
export function nextLabel(labels: string[]): number {
  const nums = labels.map(Number).filter((n) => Number.isFinite(n))
  return nums.length ? Math.max(...nums) + 1 : 1
}

/** "12 questões · gabarito completo" / "faltam 3 no gabarito". */
export function keyProgress(total: number, withKey: number) {
  if (total === 0) return { label: 'Sem questões ainda', complete: false }
  const missing = total - withKey
  return missing === 0
    ? { label: 'Gabarito completo', complete: true }
    : { label: missing === 1 ? 'Falta 1 resposta no gabarito' : `Faltam ${missing} respostas no gabarito`, complete: false }
}

export const DIFFICULTY_LABEL: Record<1 | 2 | 3, string> = { 1: 'Fácil', 2: 'Média', 3: 'Difícil' }
