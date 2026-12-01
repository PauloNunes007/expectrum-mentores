/** Funções de apoio sobre provas e datas (sem acesso a dados). */
import type { Exam, ExamStage } from './types'

/** Converte "AAAA-MM-DD" para data local (sem fuso). */
export function parseDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Dias inteiros de hoje até a data (0 = hoje). */
export function daysUntil(iso: string, today = new Date()) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((parseDate(iso).getTime() - start.getTime()) / 86_400_000)
}

const longDate = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const shortDate = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })

export const formatLongDate = (iso: string) => longDate.format(parseDate(iso))
export const formatShortDate = (iso: string) => shortDate.format(parseDate(iso)).replace('.', '')

/** "faltam 12 dias", "é amanhã", "é hoje". */
export function daysLabel(days: number) {
  if (days === 0) return 'É hoje'
  if (days === 1) return 'É amanhã'
  return `${days} dias`
}

/** Próxima etapa (hoje ou depois) entre as provas informadas. */
export function nextStage(exams: Exam[]): (ExamStage & { exam: Exam }) | null {
  const upcoming = exams
    .flatMap((exam) => exam.stages.map((s) => ({ ...s, exam })))
    .filter((s) => daysUntil(s.date) >= 0)
    .sort((a, b) => a.date.localeCompare(b.date))
  return upcoming[0] ?? null
}
