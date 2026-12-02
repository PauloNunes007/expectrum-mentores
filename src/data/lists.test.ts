import { describe, expect, it } from 'vitest'
import { keyProgress, lettersFor, nextLabel, parseAnswerKey } from './lists'

describe('letras das questões', () => {
  it('múltipla escolha usa A até a última alternativa', () => expect(lettersFor('multipla', 4)).toEqual(['A', 'B', 'C', 'D']))
  it('certo ou errado usa C e E', () => expect(lettersFor('certo_errado', 2)).toEqual(['C', 'E']))
})

describe('gabarito colado em texto', () => {
  it('entende vários formatos numerados', () => {
    const r = parseAnswerKey('1A 2-c, 03) b; Q4: E\n5. d', 'multipla')
    expect(r.problems).toEqual([])
    expect(r.entries.map((e) => `${e.label}${e.answer}`)).toEqual(['1A', '2C', '3B', '4E', '5D'])
  })
  it('entende só as letras em sequência', () => {
    const r = parseAnswerKey('A C D B E', 'multipla', 5, 11)
    expect(r.entries.map((e) => `${e.label}${e.answer}`)).toEqual(['11A', '12C', '13D', '14B', '15E'])
  })
  it('marca questão anulada', () => {
    const r = parseAnswerKey('1A 2X 3 anulada', 'multipla')
    expect(r.entries.filter((e) => e.annulled).map((e) => e.label)).toEqual(['2', '3'])
  })
  it('não adivinha: letra fora das alternativas vira problema', () => {
    const r = parseAnswerKey('1A 2E', 'multipla', 4)
    expect(r.entries.map((e) => e.label)).toEqual(['1'])
    expect(r.problems[0]).toContain('Questão 2')
  })
  it('número repetido vira problema', () => {
    expect(parseAnswerKey('1A 1B', 'multipla').problems[0]).toContain('mais de uma vez')
  })
  it('certo ou errado', () => {
    const r = parseAnswerKey('1C 2E 3A', 'certo_errado')
    expect(r.entries.length).toBe(2)
    expect(r.problems.length).toBe(1)
  })
  it('texto vazio não gera nada', () => expect(parseAnswerKey('  ', 'multipla')).toEqual({ entries: [], problems: [] }))
})

describe('apoio', () => {
  it('próximo número', () => {
    expect(nextLabel([])).toBe(1)
    expect(nextLabel(['1', '2', '10'])).toBe(11)
  })
  it('progresso do gabarito', () => {
    expect(keyProgress(10, 10).complete).toBe(true)
    expect(keyProgress(10, 7).label).toBe('Faltam 3 respostas no gabarito')
  })
})
