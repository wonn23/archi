import type {LegalProvision} from '@/legal/document/entities/legal-provision.entity'
import {toContentHash} from '@/legal/document/utils/content-hash'
import type {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import type {FindOperator, Repository} from 'typeorm'
import {describe, expect, it} from 'vitest'
import {ProvisionRevisionService} from './provision-revision.service'

// 천안시 도시계획 조례. 2027-02-01 시행본에서 제56조제1항제4호만 바뀌었다고 둔다
const ORDINANCES = [
  {
    id: '1',
    kind: '자치법규',
    sourceId: '2152964',
    serialNo: '1932763',
    effectiveDate: '2024-05-17',
    promulgationDate: '2024-05-13',
    revisionType: '일부개정',
  },
  {
    id: '2',
    kind: '자치법규',
    sourceId: '2152964',
    serialNo: '2181629',
    effectiveDate: '2027-02-01',
    promulgationDate: '2026-11-02',
    revisionType: '일부개정',
  },
  // 2027-06-01에 폐지된다고 둔다. 본문은 저장하지 않는다
  {
    id: '3',
    kind: '자치법규',
    sourceId: '2152964',
    serialNo: '9999999',
    effectiveDate: '2027-06-01',
    promulgationDate: '2027-05-01',
    revisionType: '폐지',
  },
] as unknown as LegalDocument[]

const rows = (versionId: string, firstId: number, item: string) =>
  [
    ['제56조', '제56조(건폐율)', null],
    ['제56조제1항', '① 다음 각 호와 같다.', firstId],
    ['제56조제1항제4호', item, firstId + 1],
  ].map(([path, text, parentId], index) => ({
    id: String(firstId + index),
    parentId: parentId === null ? null : String(parentId),
    documentId: versionId,
    path,
    text,
    contentHash: toContentHash(String(text)),
    isDeleted: false,
  })) as unknown as LegalProvision[]

const PROVISIONS = [
  ...rows('1', 11, '4. 제2종일반주거지역 : 60퍼센트 이하'),
  ...rows('2', 21, '4. 제2종일반주거지역 : 50퍼센트 이하'),
]

type Where = Record<string, FindOperator<string> | string>

// 같은 값과 In(...) 조건만 흉내 낸다. contentFetchedAt은 모두 채워져 있다고 본다
const matches = (row: object, where: Where) =>
  Object.entries(where)
    .filter(([key]) => key !== 'contentFetchedAt')
    .every(([key, condition]) => {
      const own = (row as Record<string, string>)[key]!
      return typeof condition === 'string'
        ? condition === own
        : (condition.value as unknown as string[]).includes(own)
    })

const repository = <T extends object>(items: T[]) =>
  ({
    findBy: async (where: Where) => items.filter((row) => matches(row, where)),
    find: async ({where}: {where: Where[]}): Promise<T[]> =>
      items.filter((row) => where.some((one) => matches(row, one))),
  }) as unknown as Repository<T>

const service = new ProvisionRevisionService(
  repository(PROVISIONS),
  repository(ORDINANCES),
)

describe('ProvisionRevisionService.getRevisions', () => {
  it('새 버전의 시행일이 기준일보다 늦으면 옛 버전으로 판단한다', async () => {
    const revisions = await service.getRevisions(['13'], '2026-12-24')
    expect(revisions.get('13')).toEqual({
      result: '변경없음',
      effectiveFrom: '2024-05-17',
      sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1932763',
      changes: [],
    })
  })

  it('새 버전이 시행되면 바뀐 조문의 옛 글과 새 글을 준다', async () => {
    const revisions = await service.getRevisions(['13'], '2027-02-01')
    expect(revisions.get('13')).toEqual({
      result: '변경됨',
      effectiveFrom: '2027-02-01',
      sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2181629',
      changes: [
        {
          article: '제56조제1항제4호',
          previousText: '4. 제2종일반주거지역 : 60퍼센트 이하',
          currentText: '4. 제2종일반주거지역 : 50퍼센트 이하',
        },
      ],
    })
  })

  it('기준일에 폐지됐으면 앞 버전과 비교하지 않고 폐지됨과 폐지일을 준다', async () => {
    const dayBefore = await service.getRevisions(['13'], '2027-05-31')
    expect(dayBefore.get('13')?.result).toBe('변경됨')
    const revisions = await service.getRevisions(['13'], '2027-06-01')
    expect(revisions.get('13')).toEqual({
      result: '폐지됨',
      effectiveFrom: '2027-06-01',
      sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=9999999',
      changes: [],
    })
  })

  it('조문과 연결되지 않은 규칙의 조례도 일련번호로 폐지를 찾는다', async () => {
    const before = await service.getAbolitions(['1932763'], '2027-05-31')
    expect(before.size).toBe(0)
    const abolitions = await service.getAbolitions(['1932763'], '2027-06-01')
    expect(abolitions.get('1932763')).toMatchObject({
      result: '폐지됨',
      effectiveFrom: '2027-06-01',
    })
  })

  it('연결된 조문이 없으면 빈 결과를 준다', async () => {
    expect((await service.getRevisions([], '2026-12-24')).size).toBe(0)
  })
})

it('기준일 최신 시행본의 본문이 없으면 종전 조문으로 확정하지 않는다', async () => {
  const documents = ORDINANCES.map((row) =>
    row.id === '2' ? {...row, contentFetchedAt: null} : row,
  )
  const check = new ProvisionRevisionService(
    repository(PROVISIONS),
    repository(documents),
  )
  expect(
    (await check.getRevisions(['13'], '2027-03-01')).get('13')?.result,
  ).toBe('연결안됨')
})
