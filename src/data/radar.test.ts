import { describe, expect, it } from 'vitest'
import { DEFAULT_RULES, radarStatus } from './radar'
import { addDays, todayISO } from './goals'
import type { MentorStudent } from './types'

const student = (over: Partial<MentorStudent>): MentorStudent =>
  ({
    id: 's', name: 'Aluno', course: 'Medicina', focusExamName: 'ENEM', phase: 'base', hoursPerDay: 4,
    goalsTotal: 10, goalsDue: 4, goalsDone: 4, goalsDueDone: 4, minutesStudied: 0, minutesPlanned: 0,
    lastLogOn: todayISO(), checkin: null, materials: { 'nao-aberto': 0, aberto: 0, concluido: 0 }, history: [],
    ...over,
  }) as MentorStudent

describe('radar de abandono (regras padrão)', () => {
  it('em dia quando registra e cumpre as metas vencidas', () => expect(radarStatus(student({}), DEFAULT_RULES).status).toBe('em-dia'))
  it('sumido quando nunca registrou', () => expect(radarStatus(student({ lastLogOn: null }), DEFAULT_RULES).status).toBe('sumido'))
  it('sumido com 7 dias sem registro', () => expect(radarStatus(student({ lastLogOn: addDays(todayISO(), -7) }), DEFAULT_RULES).status).toBe('sumido'))
  it('atenção com 3 dias sem registro', () => expect(radarStatus(student({ lastLogOn: addDays(todayISO(), -3) }), DEFAULT_RULES).status).toBe('atencao'))
  it('atenção com menos de 50% das metas vencidas', () => {
    const r = radarStatus(student({ goalsDue: 4, goalsDueDone: 1 }), DEFAULT_RULES)
    expect(r.status).toBe('atencao')
    expect(r.reasons[0]).toContain('25%')
  })
  it('início da semana (nenhuma meta vencida) não gera atenção', () =>
    expect(radarStatus(student({ goalsDue: 0, goalsDueDone: 0 }), DEFAULT_RULES).status).toBe('em-dia'))
})
