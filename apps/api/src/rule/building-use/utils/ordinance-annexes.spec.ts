import {describe, expect, it} from 'vitest'
import {findOrdinanceAnnexes} from './ordinance-annexes'

type Params = Parameters<typeof findOrdinanceAnnexes>

const current = {
  version: {name: '김포시 도시계획 조례', effectiveDate: '2026-01-01'},
  sourceUrl: 'https://example.com/ordinance',
} as Params[0]

const annexOf = (path: string, title: string) =>
  ({path, title, body: ''}) as Params[1][number]

const find = (...annexes: Params[1][number][]) =>
  findOrdinanceAnnexes(current, annexes, ['계획관리지역'], '김포시')

describe('findOrdinanceAnnexes', () => {
  it('제목을 밑줄로 이어 적은 별표도 찾는다', () => {
    const title = '[별표_19]계획관리지역_안에서_건축할_수_없는_건축물'
    const found = find(
      annexOf('별표 18', '[별표 18] 생산관리지역 안에서 건축할 수 있는 건축물'),
      annexOf('별표 19', title),
    )
    expect(found).toMatchObject([{article: '별표 19', annexTitle: title}])
  })

  it('제목으로 찾지 못하면 별표를 묶은 파일을 가리킨다', () => {
    const others = [annexOf('별표 1', '[별표 1] 수수료')]
    expect(find(...others, annexOf('별표', '별표'))).toMatchObject([
      {article: '별표'},
    ])
    expect(find(...others, annexOf('별표 2', '[별표 2] 서류'))).toEqual([])
  })
})
