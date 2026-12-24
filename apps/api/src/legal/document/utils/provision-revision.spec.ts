import {describe, expect, it} from 'vitest'
import {toContentHash} from './content-hash'
import {
  type ComparableProvision,
  compareProvisions,
  versionInForce,
} from './provision-revision'

const provision = (path: string, text: string): ComparableProvision => ({
  path,
  text,
  contentHash: toContentHash(text),
  isDeleted: false,
})

const ITEM = provision(
  '제64조제1항제4호',
  '4. 제2종일반주거지역 : 60퍼센트 이하',
)
const PARAGRAPH = provision('제64조제1항', '① 다음 각 호와 같다.')
const ARTICLE = provision('제64조', '제64조(용적률)')
const LINKED = [ITEM, PARAGRAPH, ARTICLE] as const

const compare = (...current: ComparableProvision[]) =>
  compareProvisions(
    [...LINKED],
    new Map(current.map((item) => [item.path, item])),
  )

describe('compareProvisions', () => {
  it('새 버전에서도 근거 조문과 상위 행이 같으면 변경없음이다', () => {
    const revised = provision(ITEM.path, `${ITEM.text} <개정 2027.1.1.>`)
    expect(compare(revised, PARAGRAPH, ARTICLE)).toEqual({
      result: '변경없음',
      changes: [],
    })
  })

  it('60퍼센트가 50퍼센트로 바뀌면 변경됨이고 옛 글과 새 글을 준다', () => {
    const next = provision(ITEM.path, '4. 제2종일반주거지역 : 50퍼센트 이하')
    expect(compare(next, PARAGRAPH, ARTICLE)).toEqual({
      result: '변경됨',
      changes: [
        {
          article: ITEM.path,
          previousText: ITEM.text,
          currentText: next.text,
        },
      ],
    })
  })

  it('호는 같고 항의 글만 바뀌어도 변경됨이다', () => {
    const next = provision(PARAGRAPH.path, '① 다음과 같다. 다만, 예외로 한다.')
    const {result, changes} = compare(ITEM, next, ARTICLE)
    expect(result).toBe('변경됨')
    expect(changes.map(({article}) => article)).toEqual([PARAGRAPH.path])
  })

  it('호가 같아도 하위 목이 바뀌거나 새로 생기면 변경됨이다', () => {
    const current = new Map(LINKED.map((item) => [item.path, item]))
    const item = provision(`${ITEM.path}가목`, '가. 공동주택 : 50퍼센트 이하')
    const revised = provision(item.path, '가. 공동주택 : 40퍼센트 이하')
    const compareItems = (
      linked: ComparableProvision[],
      next: ComparableProvision[],
    ) => compareProvisions([...LINKED], current, {linked, current: next})
    expect(compareItems([item], [item]).result).toBe('변경없음')
    expect(compareItems([item], [revised])).toEqual({
      result: '변경됨',
      changes: [
        {
          article: item.path,
          previousText: item.text,
          currentText: revised.text,
        },
      ],
    })
    expect(compareItems([], [item])).toEqual({
      result: '변경됨',
      changes: [
        {article: item.path, previousText: null, currentText: item.text},
      ],
    })
    expect(compareItems([item], []).changes).toEqual([
      {article: item.path, previousText: item.text, currentText: null},
    ])
  })

  it('조문이 없거나 삭제됐으면 삭제됨이다', () => {
    expect(compare(PARAGRAPH, ARTICLE)).toMatchObject({
      result: '삭제됨',
      changes: [{article: ITEM.path, currentText: null}],
    })
    const deleted = {...provision(ITEM.path, '4. 삭제'), isDeleted: true}
    expect(compare(deleted, PARAGRAPH, ARTICLE).result).toBe('삭제됨')
  })
})

describe('versionInForce', () => {
  // 천안시 도시계획 조례. 법제처의 현행은 2027-02-01 시행본이다
  const versions = [
    {
      id: '2',
      effectiveDate: '2027-02-01',
      promulgationDate: '2026-11-02',
      revisionType: '일부개정',
    },
    {
      id: '1',
      effectiveDate: '2024-05-17',
      promulgationDate: '2024-05-13',
      revisionType: '일부개정',
    },
  ]

  it('시행일이 기준일 이전인 버전 가운데 가장 늦은 것을 고른다', () => {
    expect(versionInForce(versions, '2026-12-24')?.id).toBe('1')
    expect(versionInForce(versions, '2027-01-31')?.id).toBe('1')
    expect(versionInForce(versions, '2027-02-01')?.id).toBe('2')
    expect(versionInForce(versions, '2020-01-01')).toBeNull()
  })

  it('시행일이 같으면 나중에 공포된 버전을 고른다', () => {
    const sameDay = versions.map((version) => ({
      ...version,
      effectiveDate: '2026-01-01',
    }))
    expect(versionInForce(sameDay, '2026-12-24')?.id).toBe('2')
  })

  // (구)광주광역시 도시계획 조례. 2026-12-17에 폐지됐다
  const REVISED = {
    id: '2084475',
    effectiveDate: '2025-11-11',
    promulgationDate: '2025-11-11',
    revisionType: '일부개정',
  }
  const ABOLISHED = {
    id: '2196999',
    effectiveDate: '2026-12-17',
    promulgationDate: '2026-12-17',
    revisionType: '폐지',
  }

  it('폐지 전날까지는 마지막 버전이고, 폐지일부터는 앞 버전으로 돌아가지 않고 없다', () => {
    const abolished = [ABOLISHED, REVISED]
    expect(versionInForce(abolished, '2026-12-16')?.id).toBe('2084475')
    expect(versionInForce(abolished, '2026-12-17')).toBeNull()
    expect(versionInForce(abolished, '2030-01-01')).toBeNull()
  })

  it('폐지 뒤 다시 제정되면 그 시행일부터 새 버전이다', () => {
    const enacted = {
      id: '3',
      effectiveDate: '2027-01-01',
      promulgationDate: '2026-12-20',
      revisionType: '제정',
    }
    const all = [REVISED, ABOLISHED, enacted]
    expect(versionInForce(all, '2026-12-31')).toBeNull()
    expect(versionInForce(all, '2027-01-01')?.id).toBe('3')
  })

  it('폐지제정은 새로 제정한 것이라 시행 중인 버전이다', () => {
    const replaced = {...ABOLISHED, revisionType: '폐지제정'}
    expect(versionInForce([REVISED, replaced], '2026-12-17')?.id).toBe(
      '2196999',
    )
  })
})
