import {LawConnectionError, LawNotFoundError} from '@/common/errors/law.error'
import type {Law} from '@/law/entities/laws.entity'
import type {LawService} from '@/law/law.service'
import type {Ordinance} from '@/ordinance/entities/ordinance.entity'
import type {OrdinanceService} from '@/ordinance/ordinance.service'
import {Logger} from '@nestjs/common'
import {orderBy, sortBy} from 'lodash'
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
  | 'promulgationDate'
  | 'contentFetchedAt'
  | 'isLatestPromulgated'
  | 'revisionType'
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
  promulgationDate: effectiveDate,
  contentFetchedAt: null,
  isLatestPromulgated: ordinanceSerialNo === '2181629',
  revisionType: '일부개정',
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
    find: async ({where}: {where: object | object[]}) =>
      Array.isArray(where)
        ? orderBy(
            [...rows.values()].filter(
              ({contentFetchedAt, revisionType}) =>
                contentFetchedAt || revisionType === '폐지',
            ),
            'promulgationDate',
            'desc',
          )
        : sortBy([...rows.values()], 'effectiveDate'),
  }
  const lawService = {
    syncLaws: vi.fn(async () => [{savedCount: 1}]),
    syncAbolition: vi.fn(async () => false),
  }
  const ordinanceService = {
    getBody: vi.fn(async (serialNo: string) => body(serialNo)),
    saveVersions: vi.fn(
      async (latest: SavedOrdinance[], others: SavedOrdinance[] = []) => {
        for (const row of [...latest, ...others]) {
          const {ordinanceSerialNo} = row
          rows.set(ordinanceSerialNo, rows.get(ordinanceSerialNo) ?? row)
        }
      },
    ),
    getLatestBody: vi.fn(async () => body('2181629')),
    findVersions: vi.fn(
      async (_name: string, _id: string, versionScope: string) =>
        versionScope === '최신공포본' ? [LATEST] : [LATEST, OLD],
    ),
  }
  const service = new LegalProvisionService(
    lawService as unknown as LawService,
    ordinanceService as unknown as OrdinanceService,
    laws as unknown as Repository<Law>,
    ordinances as unknown as Repository<Ordinance>,
  )
  return {service, insert, lawService, ordinanceService, manager, rows}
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
      '최신공포본',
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

describe('LegalProvisionService.syncNewOrdinanceVersions', () => {
  const SAVED = {...OLD, contentFetchedAt: new Date()}

  it('새 버전이 없으면 본문을 받지 않는다', async () => {
    const {service, ordinanceService} = setup([
      {...LATEST, contentFetchedAt: new Date()},
    ])
    await service.syncNewOrdinanceVersions('2152964')
    expect(ordinanceService.findVersions).toHaveBeenCalledTimes(1)
    expect(ordinanceService.getBody).not.toHaveBeenCalled()
    expect(ordinanceService.saveVersions).not.toHaveBeenCalled()
  })

  it('새 버전이 없어도 최신공포본 표시가 법제처와 다르면 맞춘다', async () => {
    const {service, ordinanceService} = setup([
      {...LATEST, contentFetchedAt: new Date(), isLatestPromulgated: false},
    ])
    await service.syncNewOrdinanceVersions('2152964')
    expect(ordinanceService.saveVersions).toHaveBeenCalledWith([LATEST])
    expect(ordinanceService.getBody).not.toHaveBeenCalled()
  })

  it('지난 확인 뒤 두 번 개정됐으면 사이의 버전도 먼저 공포된 순서로 저장한다', async () => {
    const {service, ordinanceService} = setup([SAVED])
    const between = version('2100000', '2026-01-01')
    const ancient = version('1000000', '2010-01-01')
    ordinanceService.findVersions.mockImplementation(
      async (_name, _id, versionScope) =>
        versionScope === '최신공포본'
          ? [LATEST]
          : [LATEST, between, OLD, ancient],
    )
    const saved = await service.syncNewOrdinanceVersions('2152964')
    expect(saved.flatMap((item) => item?.effectiveDate ?? [])).toEqual([
      '2026-01-01',
      '2027-02-01',
    ])
    const [[latest, others]] = ordinanceService.saveVersions.mock.calls
    expect(latest).toEqual([LATEST])
    expect(others).not.toContainEqual(ancient)
  })

  it('이름이 바뀌어 찾지 못하면 자치법규ID로 본문을 받아 새 이름으로 찾는다', async () => {
    const {service, ordinanceService} = setup([
      {...SAVED, name: '천안시 옛 도시계획 조례'},
    ])
    ordinanceService.findVersions.mockImplementation(
      async (name, _id, versionScope) =>
        name === LATEST.name && versionScope === '최신공포본' ? [LATEST] : [],
    )
    const saved = await service.syncNewOrdinanceVersions('2152964')
    expect(ordinanceService.getLatestBody).toHaveBeenCalledWith('2152964')
    expect(saved.filter(Boolean)).toHaveLength(1)
  })

  const ABOLISHED = {...version('2196999', '2026-12-17'), revisionType: '폐지'}

  it('최신공포본에 없고 전체버전의 마지막이 폐지면, 본문 없이 폐지 행만 저장하고 실패하지 않는다', async () => {
    const {service, ordinanceService, rows} = setup([SAVED])
    // 시행일을 모르는 옛 버전은 시행일자가 9999-12-31이다
    const unknown = {
      ...version('741644', '9999-12-31'),
      promulgationDate: '2006-09-29',
    }
    ordinanceService.findVersions.mockImplementation(
      async (_name, _id, versionScope) =>
        versionScope === '최신공포본' ? [] : [ABOLISHED, unknown, OLD],
    )
    await service.syncNewOrdinanceVersions('2152964')
    expect(rows.has('2196999')).toBe(true)
    expect(ordinanceService.saveVersions.mock.calls[0]![0]).toEqual([ABOLISHED])
    expect(ordinanceService.getBody).not.toHaveBeenCalled()
    expect(ordinanceService.getLatestBody).not.toHaveBeenCalled()
  })

  it('이미 저장한 폐지는 다시 저장하지 않는다', async () => {
    const {service, ordinanceService} = setup([
      {...SAVED, isLatestPromulgated: false},
      {...ABOLISHED, isLatestPromulgated: true},
    ])
    ordinanceService.findVersions.mockImplementation(
      async (_name, _id, versionScope) =>
        versionScope === '최신공포본' ? [] : [ABOLISHED, OLD],
    )
    await service.syncNewOrdinanceVersions('2152964')
    expect(ordinanceService.saveVersions).not.toHaveBeenCalled()
  })

  it('폐지 뒤 다시 제정되면 폐지 행과 새 버전을 저장하고 새 버전의 본문만 받는다', async () => {
    const {service, ordinanceService, rows} = setup([SAVED])
    const enacted = {...version('3000000', '2027-03-01'), revisionType: '제정'}
    ordinanceService.findVersions.mockImplementation(
      async (_name, _id, versionScope) =>
        versionScope === '최신공포본' ? [enacted] : [enacted, ABOLISHED, OLD],
    )
    await service.syncNewOrdinanceVersions('2152964')
    expect([...rows.keys()].sort()).toEqual(['1932763', '2196999', '3000000'])
    expect(ordinanceService.getBody.mock.calls).toEqual([['3000000']])
  })

  it('조회가 실패하면 폐지로 보지 않고 실패한다', async () => {
    const {service, ordinanceService} = setup([SAVED])
    ordinanceService.findVersions
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(new LawConnectionError())
    await expect(
      service.syncNewOrdinanceVersions('2152964'),
    ).rejects.toBeInstanceOf(LawConnectionError)
    expect(ordinanceService.saveVersions).not.toHaveBeenCalled()
  })

  it('목록에서 끝내 찾지 못하면 변경 없음으로 넘기지 않고 실패한다', async () => {
    const {service, ordinanceService} = setup([SAVED])
    ordinanceService.findVersions.mockResolvedValue([])
    await expect(
      service.syncNewOrdinanceVersions('2152964'),
    ).rejects.toBeInstanceOf(LawNotFoundError)
  })
})

describe('LegalProvisionService.syncLaw', () => {
  it('현행·시행예정에 없으면 연혁에서 폐지를 확인하고, 폐지가 아니면 실패한다', async () => {
    const {service, lawService} = setup()
    lawService.syncLaws.mockResolvedValue([{savedCount: 0}])
    await expect(service.syncLaw('건축법')).rejects.toBeInstanceOf(
      LawNotFoundError,
    )
    lawService.syncAbolition.mockResolvedValue(true)
    await expect(service.syncLaw('건축법')).resolves.toEqual([])
  })
})
