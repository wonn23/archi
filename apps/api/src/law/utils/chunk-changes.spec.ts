import {describe, expect, it} from 'vitest'
import {findChunkChanges} from './chunk-changes'

const saved = (id: string, textId: string, seq: number, content: string) => ({
  id,
  textId,
  seq,
  content,
})
const draft = (textId: string, seq: number, content: string) => ({
  textId,
  path: '제1조',
  seq,
  content,
  issues: [],
})

describe('findChunkChanges', () => {
  it('같은 조각을 다시 저장하면 바뀌는 것이 없다', () => {
    const changes = findChunkChanges(
      [saved('1', '10', 0, '가'), saved('2', '10', 1, '나')],
      [draft('10', 0, '가'), draft('10', 1, '나')],
    )
    expect(changes).toEqual({added: [], removed: []})
  })

  it('글이 바뀐 조각은 바꾸고, 남는 옛 조각은 지운다', () => {
    const {added, removed} = findChunkChanges(
      [saved('1', '10', 0, '가'), saved('2', '10', 1, '나')],
      [draft('10', 0, '다'), draft('11', 0, '나')],
    )
    expect(added.map(({content}) => content)).toEqual(['다', '나'])
    expect(removed.map(({id}) => id)).toEqual(['1', '2'])
  })
})
