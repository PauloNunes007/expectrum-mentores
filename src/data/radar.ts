/**
 * Radar de abandono: decide se o aluno está "em dia", em "atenção" ou "sumido".
 * As regras ficam em um lugar só (RadarRules) e o mentor pode ajustar.
 */
import { daysUntil } from './exams'
import type { MentorStudent, RadarRules, StudentStatus } from './types'

export const DEFAULT_RULES: RadarRules = { attentionBelowPercent: 50, attentionAfterDays: 3, missingAfterDays: 7 }

/** Dias desde o último registro (null = nunca registrou). */
export function daysSinceLog(s: MentorStudent) {
  return s.lastLogOn ? -daysUntil(s.lastLogOn) : null
}

/** % de cumprimento das metas que já venceram (null se nenhuma venceu ainda). */
export function duePercent(s: MentorStudent) {
  return s.goalsDue ? Math.round((s.goalsDueDone / s.goalsDue) * 100) : null
}

export interface RadarResult {
  status: StudentStatus
  /** Motivos em linguagem simples, para o mentor entender o status. */
  reasons: string[]
}

export function radarStatus(s: MentorStudent, rules: RadarRules): RadarResult {
  const days = daysSinceLog(s)
  const percent = duePercent(s)
  const reasons: string[] = []

  if (days === null || days >= rules.missingAfterDays) {
    reasons.push(days === null ? 'Ainda não registrou nenhuma meta.' : `Sem registro há ${days} dias.`)
    return { status: 'sumido', reasons }
  }
  if (days >= rules.attentionAfterDays) reasons.push(`Sem registro há ${days} dias.`)
  if (percent !== null && percent < rules.attentionBelowPercent)
    reasons.push(`Fez ${percent}% das metas que já venceram (abaixo de ${rules.attentionBelowPercent}%).`)
  return { status: reasons.length ? 'atencao' : 'em-dia', reasons }
}

const ORDER: Record<StudentStatus, number> = { sumido: 0, atencao: 1, 'em-dia': 2 }
/** Ordem do painel: sumidos, depois atenção, depois em dia; dentro, quem está há mais tempo sem registro. */
export function compareByRadar(a: { status: StudentStatus; days: number | null }, b: { status: StudentStatus; days: number | null }) {
  return ORDER[a.status] - ORDER[b.status] || (b.days ?? 999) - (a.days ?? 999)
}

/** "hoje", "ontem", "há 4 dias", "nunca". */
export function lastLogLabel(days: number | null) {
  if (days === null) return 'Nunca'
  if (days === 0) return 'Hoje'
  if (days === 1) return 'Ontem'
  return `Há ${days} dias`
}
