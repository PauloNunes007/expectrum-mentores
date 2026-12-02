import { describe, expect, it } from 'vitest'
import { activeSubjects, findSubject, findTopic, groupByArea } from './catalog'
import type { CatalogSubject } from './types'

const quimica: CatalogSubject = {
  id: 'q', name: 'Química', area: 'natureza', own: false, hidden: false, archived: false,
  topics: [{ id: 't', subjectId: 'q', name: 'Equilíbrio químico', own: false, hidden: false, archived: false }],
}
const artes: CatalogSubject = { ...quimica, id: 'a', name: 'Artes', area: 'linguagens', hidden: true, topics: [] }

describe('catálogo', () => {
  it('acha matéria e assunto sem diferenciar acento e maiúscula', () => {
    expect(findSubject([quimica], ' quimica ')?.id).toBe('q')
    expect(findTopic(quimica, 'EQUILIBRIO QUIMICO')?.id).toBe('t')
    expect(findSubject([quimica], '')).toBeUndefined()
  })
  it('itens escondidos não aparecem para uso', () => expect(activeSubjects([quimica, artes]).map((s) => s.id)).toEqual(['q']))
  it('agrupa por área na ordem da prova', () => expect(groupByArea([artes, quimica]).map((g) => g.area)).toEqual(['natureza', 'linguagens']))
})
