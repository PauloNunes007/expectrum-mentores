/** Funções de apoio sobre semanas e metas (sem acesso a dados). */
import type { GoalLog, GoalStatus, GoalUnit, WeeklyGoal } from './types'
import { parseDate } from './exams'

export const DAY_SHORT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
export const DAY_LONG = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo']

export function toISO(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export const todayISO = () => toISO(new Date())

/** Segunda-feira da semana da data informada. */
export function startOfWeek(d = new Date()) {
  const date = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const offset = (date.getDay() + 6) % 7 // segunda = 0
  date.setDate(date.getDate() - offset)
  return toISO(date)
}

export function addDays(iso: string, days: number) {
  const d = parseDate(iso)
  d.setDate(d.getDate() + days)
  return toISO(d)
}

/** Índice do dia na semana (0 = segunda). */
export const weekdayIndex = (iso: string) => (parseDate(iso).getDay() + 6) % 7

const UNITS: Record<GoalUnit, [string, string]> = {
  questoes: ['questão', 'questões'],
  blocos: ['bloco', 'blocos'],
  redacoes: ['redação', 'redações'],
  paginas: ['página', 'páginas'],
  simulados: ['simulado', 'simulados'],
}
export const unitLabel = (q: number, unit: GoalUnit) => `${q} ${UNITS[unit][q === 1 ? 0 : 1]}`

/** "Funções · 30 questões" ou "40 questões · tema livre". */
export function goalDetail(goal: WeeklyGoal) {
  const amount = unitLabel(goal.quantity, goal.unit)
  return goal.kind === 'fechada' && goal.topic ? `${goal.topic} · ${amount}` : `${amount} · tema livre`
}

/** "45 min", "1h", "1h 30min". */
export function formatMinutes(total: number) {
  if (total < 60) return `${total} min`
  const h = Math.floor(total / 60)
  const m = total % 60
  return m ? `${h}h ${m}min` : `${h}h`
}

/** Feita se tem registro; atrasada se o dia (ou a semana) já passou; senão pendente. */
export function goalStatus(goal: WeeklyGoal, log: GoalLog | undefined, today = todayISO()): GoalStatus {
  if (log) return 'feita'
  const due = goal.day === null ? addDays(goal.weekStart, 6) : addDays(goal.weekStart, goal.day)
  return due < today ? 'atrasada' : 'pendente'
}

const shortRange = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })
/** "30 nov – 6 dez". */
export function weekRangeLabel(weekStart: string) {
  const f = (iso: string) => shortRange.format(parseDate(iso)).replace('.', '').replace(' de ', ' ')
  return `${f(weekStart)} – ${f(addDays(weekStart, 6))}`
}

/** Dias da semana (0 = segunda) em que houve pelo menos um registro. */
export function activeWeekdays(logs: GoalLog[], weekStart: string) {
  const days = new Set<number>()
  for (const l of logs) {
    const offset = Math.round((parseDate(l.doneOn).getTime() - parseDate(weekStart).getTime()) / 86_400_000)
    if (offset >= 0 && offset < 7) days.add(offset)
  }
  return days
}

/** Dias seguidos com registro, terminando hoje (ou ontem, se hoje ainda não teve). */
export function currentStreak(logs: GoalLog[], today = todayISO()) {
  const dates = new Set(logs.map((l) => l.doneOn))
  let day = dates.has(today) ? today : addDays(today, -1)
  let count = 0
  while (dates.has(day)) {
    count++
    day = addDays(day, -1)
  }
  return count
}

/** "Bom dia", "Boa tarde" ou "Boa noite". */
export function greeting(date = new Date()) {
  const h = date.getHours()
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'
}
