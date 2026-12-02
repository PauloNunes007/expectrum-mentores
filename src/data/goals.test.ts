import { describe, expect, it } from 'vitest'
import { addDays, currentStreak, formatMinutes, goalStatus, startOfWeek, weekdayIndex } from './goals'
import type { WeeklyGoal } from './types'

const goal = (day: number | null): WeeklyGoal => ({
  id: 'g', weekStart: '2026-11-30', subject: 'Química', kind: 'flexivel', quantity: 10, unit: 'questoes', day, estimatedMinutes: 60,
})

describe('semanas', () => {
  it('a semana começa na segunda-feira', () => {
    expect(startOfWeek(new Date(2026, 11, 2))).toBe('2026-11-30') // quarta → segunda
    expect(startOfWeek(new Date(2026, 11, 6))).toBe('2026-11-30') // domingo → segunda anterior
  })
  it('soma dias atravessando o mês', () => expect(addDays('2026-11-30', 2)).toBe('2026-12-02'))
  it('índice do dia: segunda = 0, domingo = 6', () => {
    expect(weekdayIndex('2026-11-30')).toBe(0)
    expect(weekdayIndex('2026-12-06')).toBe(6)
  })
})

describe('status da meta', () => {
  it('feita quando há registro', () => expect(goalStatus(goal(0), { goalId: 'g', doneOn: '2026-11-30' }, '2026-12-05')).toBe('feita'))
  it('atrasada quando o dia já passou sem registro', () => expect(goalStatus(goal(0), undefined, '2026-12-01')).toBe('atrasada'))
  it('pendente no próprio dia', () => expect(goalStatus(goal(1), undefined, '2026-12-01')).toBe('pendente'))
  it('"qualquer dia" só atrasa depois do domingo', () => {
    expect(goalStatus(goal(null), undefined, '2026-12-06')).toBe('pendente')
    expect(goalStatus(goal(null), undefined, '2026-12-07')).toBe('atrasada')
  })
})

describe('consistência e tempo', () => {
  it('conta dias seguidos até ontem se hoje ainda não teve registro', () => {
    const logs = ['2026-11-29', '2026-11-30', '2026-12-01'].map((d) => ({ goalId: d, doneOn: d }))
    expect(currentStreak(logs, '2026-12-02')).toBe(3)
    expect(currentStreak(logs, '2026-12-04')).toBe(0)
  })
  it('formata minutos', () => {
    expect(formatMinutes(45)).toBe('45 min')
    expect(formatMinutes(90)).toBe('1h 30min')
    expect(formatMinutes(120)).toBe('2h')
  })
})
