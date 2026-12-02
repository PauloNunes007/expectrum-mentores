import { describe, expect, it } from 'vitest'
import { splitMath } from './MathText'

describe('texto com fórmulas', () => {
  it('separa fórmula na linha e em destaque', () => {
    expect(splitMath('A $x^2$ e $$y$$ fim').map((p) => p.kind)).toEqual(['text', 'inline', 'text', 'block', 'text'])
  })
  it('cifrão escapado é dinheiro, não fórmula', () => {
    expect(splitMath('Custa R\\$ 10 e R\\$ 20')).toEqual([{ kind: 'text', value: 'Custa R$ 10 e R$ 20' }])
  })
  it('texto sem fórmula fica igual', () => expect(splitMath('Questão simples')).toEqual([{ kind: 'text', value: 'Questão simples' }]))
})
