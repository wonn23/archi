import {DELETED_HASH} from '@/law/utils/provision-draft'
import {describe, expect, it} from 'vitest'
import {adjacentVersions, diffVersions, type PlacedText} from './version-diff'

/** [자리, 글]. 글이 같으면 같은 행을 쓴다 */
const texts = (prefix: number, items: [string, string][]): PlacedText[] =>
  items.map(([path, text], index) => ({
    id: String(prefix + index),
    provisionId: `자리-${path}`,
    path,
    textId: `${path}-${text}`,
    contentHash: text === '삭제' ? DELETED_HASH : text,
  }))

const kinds = (previous: PlacedText[], next: PlacedText[]) =>
  diffVersions(previous, next).map(({path, kind}) => [path, kind])

describe('diffVersions', () => {
  it('신설·변경·삭제된 자리를 새 버전의 원문 순서로 준다', () => {
    const previous = texts(9, [
      ['제1조', '가'],
      ['제2조', '나'],
      ['제3조', '다'],
      ['제4조', '라'],
    ])
    const next = texts(98, [
      ['제1조', '가'],
      ['제1조의2', '새 글'],
      ['제2조', '바뀐 글'],
      ['제3조', '삭제'],
    ])
    const changes = diffVersions(previous, next)
    expect(changes.map(({path, kind}) => [path, kind])).toEqual([
      ['제1조의2', '추가'],
      ['제2조', '수정'],
      ['제3조', '삭제'],
      ['제4조', '삭제'],
    ])
    expect(changes[1]?.previous?.id).toBe('10')
    expect(changes[1]?.next?.id).toBe('100')
    expect(changes[3]?.next).toBeNull()
  })

  it('이미 삭제된 자리는 다시 알리지 않고, 되살아나면 신설로 본다', () => {
    const deleted = texts(1, [['제5조', '삭제']])
    expect(kinds(deleted, [])).toEqual([])
    expect(kinds([], deleted)).toEqual([])
    expect(kinds(deleted, texts(9, [['제5조', '가']]))).toEqual([
      ['제5조', '추가'],
    ])
  })
})

describe('adjacentVersions', () => {
  const version = (
    promulgationNo: string,
    promulgatedDate: string,
    effectiveDate: string,
    officialId = '1',
  ) => ({
    lawId: officialId,
    law: {kind: '자치법규' as const, officialId},
    serialNo: promulgationNo,
    promulgationNo,
    promulgatedDate,
    effectiveDate,
  })
  const numbers = (versions: ReturnType<typeof version>[], today: string) =>
    adjacentVersions(versions, today).map(({previous, next}) => [
      previous.promulgationNo,
      next.promulgationNo,
    ])

  it('법마다 시행 순서로 이웃한 버전을 짝짓고 첫 버전은 짝이 없다', () => {
    const versions = [
      version('30', '2026-03-01', '2026-06-01'),
      version('10', '2025-01-01', '2025-01-01'),
      version('20', '2025-06-01', '2025-06-01'),
      version('99', '2025-06-01', '2025-06-01', '2'),
    ]
    expect(numbers(versions, '2026-12-28')).toEqual([
      ['10', '20'],
      ['20', '30'],
    ])
  })

  it('지난 것으로 정한 김천시 건축 조례 제1673호는 제1692호의 개정으로 보지 않는다', () => {
    const versions = [
      version('1673', '2025-11-13', '2026-01-01', '2041406'),
      version('1692', '2025-12-26', '2025-12-26', '2041406'),
    ]
    expect(numbers(versions, '2026-12-28')).toEqual([])
    const upcoming = version('1800', '2027-01-05', '2027-02-01', '2041406')
    expect(numbers([...versions, upcoming], '2026-12-28')).toEqual([
      ['1692', '1800'],
    ])
  })

  it('지난 것으로 정한 버전은 시행 전이어도 앞 버전의 개정으로 보지 않는다', () => {
    const versions = [
      version('3188', '2026-12-15', '2026-12-15', '2096657'),
      version('3168', '2026-11-12', '2026-12-31', '2096657'),
    ]
    expect(numbers(versions, '2026-12-29')).toEqual([])
    expect(numbers(versions, '2026-12-31')).toEqual([])
  })
})
