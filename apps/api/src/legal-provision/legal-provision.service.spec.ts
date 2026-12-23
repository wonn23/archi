import {LawConnectionError} from '@/common/errors/law.error'
import type {Law} from '@/law/entities/laws.entity'
import type {LawService} from '@/law/law.service'
import type {Ordinance} from '@/ordinance/entities/ordinance.entity'
import type {OrdinanceService} from '@/ordinance/ordinance.service'
import {Logger} from '@nestjs/common'
import {sortBy} from 'lodash'
import type {EntityManager, Repository} from 'typeorm'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {LegalProvisionService} from './legal-provision.service'

type SavedOrdinance = Pick<
  Ordinance,
  | 'id'
  | 'ordinanceId'
  | 'ordinanceSerialNo'
  | 'name'
  | 'localGovernmentName'
  | 'effectiveDate'
  | 'contentFetchedAt'
>

const version = (
  ordinanceSerialNo: string,
  effectiveDate: string,
): SavedOrdinance => ({
  id: ordinanceSerialNo,
  ordinanceId: '2152964',
  ordinanceSerialNo,
  name: '천안시 도시계획 조례',
  localGovernmentName: '충청남도 천안시',
  effectiveDate,
  contentFetchedAt: null,
})

const OLD = version('1932763', '2024-05-17')
const LATEST = version('2181629', '2027-02-01')

const body = (serialNo: string) => ({
  자치법규기본정보: {
    자치법규ID: '2152964',
    자치법규일련번호: serialNo,
    자치법규명: '천안시 도시계획 조례',
  },
  조문: {
    조: {
      조문번호: '005600',
      조문여부: 'Y',
      조제목: '건폐율',
      조내용: '제56조(건폐율) \n① 다음 각 호와 같다.\n1. 가 : 50퍼센트 이하',
    },
  },
})

const setup = (saved: SavedOrdinance[] = []) => {
  const rows = new Map(saved.map((row) => [row.ordinanceSerialNo, row]))
  let nextId = 1
  const insert = vi.fn(async (values: Record<string, unknown>[]) => ({
    identifiers: values.map(() => ({id: nextId++})),
  }))
  const manager = {
    update: vi.fn(async () => ({affected: 1})),
    getRepository: () => ({insert}),
  }
  const laws = {
    find: vi.fn(async () => []),
    manager: {
      transaction: (run: (manager: EntityManager) => Promise<unknown>) =>
        run(manager as unknown as EntityManager),
    },
  }
  const ordinances = {
    findOneBy: async ({ordinanceSerialNo}: SavedOrdinance) =>
      rows.get(ordinanceSerialNo) ?? null,
    upsert: vi.fn(async (values: SavedOrdinance[]) => {
      for (const row of values) {
        const {ordinanceSerialNo} = row
        rows.set(ordinanceSerialNo, rows.get(ordinanceSerialNo) ?? row)
      }
    }),
    find: async () => sortBy([...rows.values()], 'effectiveDate'),
  }
  const lawService = {syncLaws: vi.fn(async () => [{savedCount: 1}])}
  const ordinanceService = {
    getBody: vi.fn(async (serialNo: string) => body(serialNo)),
    findVersions: vi.fn(async (_name: string, _id: string, status: string) =>
      status === '현행' ? [LATEST] : [OLD],
    ),
  }
  const service = new LegalProvisionService(
    lawService as unknown as LawService,
    ordinanceService as unknown as OrdinanceService,
    laws as unknown as Repository<Law>,
    ordinances as unknown as Repository<Ordinance>,
  )
  return {service, insert, ordinanceService, manager}
}

beforeEach(() => {
  vi.spyOn(Logger.prototype, 'warn').mockReturnValue()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('LegalProvisionService.sync', () => {
  it('규칙이 가리키는 버전과 같은 자치법규ID의 최신 버전을 저장한다', async () => {
    const {service, ordinanceService} = setup()
    const result = await service.sync(['1932763'])

    expect(result.failures).toEqual([])
    expect(
      result.saved.map(({effectiveDate, provisionCount}) => [
        effectiveDate,
        provisionCount,
      ]),
    ).toEqual([
      ['2024-05-17', 3],
      ['2027-02-01', 3],
    ])
    expect(ordinanceService.findVersions).toHaveBeenCalledWith(
      '천안시 도시계획 조례',
      '2152964',
      '현행',
    )
    // 규칙이 가리키는 버전의 본문은 자치법규ID를 얻을 때 받은 것을 다시 쓴다
    expect(ordinanceService.getBody.mock.calls).toEqual([
      ['1932763'],
      ['2181629'],
    ])
  })

  it('상위 행을 먼저 넣고 아래 행이 그 id를 가리킨다', async () => {
    const {service, insert} = setup()
    await service.sync(['1932763'])

    const [[article], [paragraph], [subparagraph]] = insert.mock.calls.map(
      ([values]) => values,
    )
    expect(article).toMatchObject({path: '제56조', parentId: null})
    expect(paragraph).toMatchObject({path: '제56조제1항', parentId: '1'})
    expect(subparagraph).toMatchObject({
      path: '제56조제1항제1호',
      parentId: '2',
      ordinanceVersionId: '1932763',
    })
  })

  it('이미 본문을 저장한 버전은 다시 받지 않는다', async () => {
    const contentFetchedAt = new Date()
    const {service, insert, ordinanceService} = setup([
      {...OLD, contentFetchedAt},
      {...LATEST, contentFetchedAt},
    ])
    const result = await service.sync(['1932763'])

    expect(result).toEqual({saved: [], skippedCount: 2, failures: []})
    expect(ordinanceService.getBody).not.toHaveBeenCalled()
    expect(insert).not.toHaveBeenCalled()
  })

  it('하나가 실패해도 나머지를 저장하고, 실패는 오류 이름만 남긴다', async () => {
    const {service, ordinanceService} = setup()
    ordinanceService.getBody.mockRejectedValueOnce(
      new LawConnectionError('https://example.test?OC=SECRET'),
    )
    const result = await service.sync(['999', '1932763'])

    expect(result.failures).toEqual([
      {target: '자치법규일련번호 999', reason: 'LawConnectionError'},
    ])
    expect(result.saved).toHaveLength(2)
  })
})
