import {
  LawConnectionError,
  LawNotFoundError,
  LawResponseError,
} from '@/common/errors/law.error'
import type {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import type {
  DocumentContents,
  LegalDocumentService,
} from '@/legal/document/legal-document.service'
import type {LawApiClient} from '@/law-open-api/law-api.client'
import type {OrdinanceApiClient} from '@/law-open-api/ordinance-api.client'
import type {LawSearchItem} from '@/law-open-api/utils/law'
import {Logger} from '@nestjs/common'
import {orderBy, sortBy} from 'lodash'
import type {Repository} from 'typeorm'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {LegalDocumentCollectorService} from './legal-document-collector.service'

// 테스트에서는 수집 간격을 기다리지 않는다
vi.mock('@/common/utils/collect-interval', () => ({
  waitCollectInterval: async () => undefined,
}))

const version = (serialNo: string, effectiveDate: string) =>
  ({
    id: serialNo,
    kind: '자치법규',
    sourceId: '2152964',
    serialNo,
    name: '천안시 도시계획 조례',
    localGovernment: '충청남도 천안시',
    effectiveDate,
    promulgationDate: effectiveDate,
    contentFetchedAt: null,
    revisionType: '일부개정',
  }) as unknown as LegalDocument

const OLD = version('1932763', '2024-05-17')
const LATEST = version('2181629', '2027-02-01')

const content = (serialNo: string) => ({
  body: {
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
  },
  rawResponse: {},
})

const setup = (saved: LegalDocument[] = []) => {
  const rows = new Map(saved.map((row) => [row.serialNo, row]))
  const documents = {
    findOneBy: async ({serialNo}: LegalDocument) => rows.get(serialNo) ?? null,
    find: vi.fn(async ({where}: {where: object | object[]}) =>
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
    ),
  }
  const update = vi.fn(async () => undefined)
  const documentService = {
    saveVersions: vi.fn(async (versions: LegalDocument[]) => {
      for (const row of versions) {
        rows.set(row.serialNo, rows.get(row.serialNo) ?? row)
      }
    }),
    saveContent: vi.fn(
      async (document: LegalDocument, contents: DocumentContents) => ({
        name: document.name,
        effectiveDate: document.effectiveDate,
        provisionCount: contents.provisions.length,
        unsplitPaths: [],
      }),
    ),
  }
  const lawApiClient = {
    searchAll: vi.fn(
      async (
        _name: string,
        _statuses?: string[],
      ): Promise<{items: LawSearchItem[]; isComplete: boolean}> => ({
        items: [],
        isComplete: true,
      }),
    ),
  }
  const ordinanceApiClient = {
    getContent: vi.fn(async (serialNo: string) => content(serialNo)),
    getLatestBody: vi.fn(async () => content('2181629').body),
    findVersions: vi.fn(
      async (_name: string, _id: string, versionScope: string) =>
        versionScope === '최신공포본' ? [LATEST] : [LATEST, OLD],
    ),
  }
  const service = new LegalDocumentCollectorService(
    lawApiClient as unknown as LawApiClient,
    ordinanceApiClient as unknown as OrdinanceApiClient,
    documentService as unknown as LegalDocumentService,
    {...documents, update} as unknown as Repository<LegalDocument>,
  )
  return {
    service,
    documents,
    update,
    documentService,
    lawApiClient,
    ordinanceApiClient,
    rows,
  }
}

beforeEach(() => {
  vi.spyOn(Logger.prototype, 'warn').mockReturnValue()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('LegalDocumentCollectorService.collectAll', () => {
  beforeEach(() => {
    vi.spyOn(
      LegalDocumentCollectorService.prototype,
      'collectLaw',
    ).mockResolvedValue([])
  })

  it('규칙이 가리키는 버전과 같은 자치법규ID의 최신 버전을 저장한다', async () => {
    const {service, ordinanceApiClient} = setup()
    const result = await service.collectAll(['1932763'])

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
    expect(ordinanceApiClient.findVersions).toHaveBeenCalledWith(
      '천안시 도시계획 조례',
      '2152964',
      '최신공포본',
    )
    // 규칙이 가리키는 버전의 본문은 자치법규ID를 얻을 때 받은 것을 다시 쓴다
    expect(ordinanceApiClient.getContent.mock.calls).toEqual([
      ['1932763'],
      ['2181629'],
    ])
  })

  it('규칙이 가리키는 버전과 최신본 사이에 공포된 버전도 저장한다', async () => {
    const {service, ordinanceApiClient} = setup()
    const between = version('2100000', '2026-01-01')
    const ancient = version('1000000', '2010-01-01')
    ordinanceApiClient.findVersions.mockImplementation(
      async (_name, _id, versionScope) =>
        versionScope === '최신공포본'
          ? [LATEST]
          : [LATEST, between, OLD, ancient],
    )
    const {saved} = await service.collectAll(['1932763'])
    expect(saved.map(({effectiveDate}) => effectiveDate)).toEqual([
      '2024-05-17',
      '2026-01-01',
      '2027-02-01',
    ])
  })

  it('규칙이 시행 전인 최신본을 가리키면 지금 시행 중인 버전도 저장한다', async () => {
    const {service} = setup()
    const {saved} = await service.collectAll(['2181629'])
    expect(saved.map(({effectiveDate}) => effectiveDate)).toEqual([
      '2024-05-17',
      '2027-02-01',
    ])
  })

  it('규칙이 가리키는 버전 뒤에 이름이 바뀐 조례도 새 이름으로 찾아 저장한다', async () => {
    const {service, ordinanceApiClient} = setup()
    const former = '천안시 옛 도시계획 조례'
    ordinanceApiClient.getContent.mockImplementation(async (serialNo) => {
      const {body, ...rest} = content(serialNo)
      const info = {...body.자치법규기본정보, 자치법규명: former}
      return {...rest, body: {...body, 자치법규기본정보: info}}
    })
    ordinanceApiClient.findVersions.mockImplementation(
      async (name, _id, versionScope) => {
        if (name === former) return versionScope === '전체버전' ? [OLD] : []
        return [LATEST]
      },
    )
    const {saved, failures} = await service.collectAll(['1932763'])
    expect(failures).toEqual([])
    expect(saved.map(({effectiveDate}) => effectiveDate)).toEqual([
      '2024-05-17',
      '2027-02-01',
    ])
  })

  it('이미 본문을 저장한 버전은 다시 받지 않는다', async () => {
    const contentFetchedAt = new Date()
    const {service, documentService, ordinanceApiClient} = setup([
      {...OLD, contentFetchedAt},
      {...LATEST, contentFetchedAt},
    ])
    const result = await service.collectAll(['1932763'])

    expect(result).toEqual({saved: [], skippedCount: 2, failures: []})
    expect(ordinanceApiClient.getContent).not.toHaveBeenCalled()
    expect(documentService.saveContent).not.toHaveBeenCalled()
  })

  it('하나가 실패해도 나머지를 저장하고, 실패는 오류 종류만 남긴다', async () => {
    const {service, ordinanceApiClient} = setup()
    ordinanceApiClient.getContent.mockRejectedValueOnce(
      new LawConnectionError('https://example.test?OC=SECRET'),
    )
    const result = await service.collectAll(['999', '1932763'])

    expect(result.failures).toEqual([
      {target: '자치법규일련번호 999', reason: 'LawConnectionError'},
    ])
    expect(result.saved).toHaveLength(2)
  })
})

describe('LegalDocumentCollectorService.collectTarget', () => {
  it('대상의 종류에 맞는 방법으로 수집한다', async () => {
    const {service} = setup()
    const [law, saved, added] = [
      vi.spyOn(service, 'collectLaw').mockResolvedValue([]),
      vi.spyOn(service, 'collectNewOrdinanceVersions').mockResolvedValue([]),
      vi.spyOn(service, 'collectOrdinance').mockResolvedValue([]),
    ]
    await service.collectTarget({kind: '법령', key: '건축법', label: ''})
    await service.collectTarget({kind: '저장된조례', key: '2152964', label: ''})
    await service.collectTarget({kind: '새조례', key: '1932763', label: ''})
    expect(law.mock.calls).toEqual([['건축법']])
    expect(saved.mock.calls).toEqual([['2152964']])
    expect(added.mock.calls).toEqual([['1932763']])
  })
})

describe('LegalDocumentCollectorService.collectNewOrdinanceVersions', () => {
  const SAVED = {...OLD, contentFetchedAt: new Date()}

  it('새 버전이 없으면 본문을 받지 않는다', async () => {
    const {service, documentService, ordinanceApiClient} = setup([
      {...LATEST, contentFetchedAt: new Date()},
    ])
    await service.collectNewOrdinanceVersions('2152964')
    expect(ordinanceApiClient.findVersions).toHaveBeenCalledTimes(1)
    expect(ordinanceApiClient.getContent).not.toHaveBeenCalled()
    expect(documentService.saveVersions).not.toHaveBeenCalled()
  })

  it('이미 저장한 최신본의 시행일을 법제처가 고쳤으면 다시 저장한다', async () => {
    const {service, documentService} = setup([
      {...LATEST, effectiveDate: '2027-01-01', contentFetchedAt: new Date()},
    ])
    await service.collectNewOrdinanceVersions('2152964')
    const [[versions]] = documentService.saveVersions.mock.calls
    expect(versions).toContainEqual(LATEST)
  })

  it('지난 확인 뒤 두 번 개정됐으면 사이의 버전도 먼저 공포된 순서로 저장한다', async () => {
    const {service, documentService, ordinanceApiClient} = setup([SAVED])
    const between = version('2100000', '2026-01-01')
    const ancient = version('1000000', '2010-01-01')
    ordinanceApiClient.findVersions.mockImplementation(
      async (_name, _id, versionScope) =>
        versionScope === '최신공포본'
          ? [LATEST]
          : [LATEST, between, OLD, ancient],
    )
    const saved = await service.collectNewOrdinanceVersions('2152964')
    expect(saved.flatMap((item) => item?.effectiveDate ?? [])).toEqual([
      '2026-01-01',
      '2027-02-01',
    ])
    const [[versions]] = documentService.saveVersions.mock.calls
    expect(versions).toEqual([LATEST, between, OLD])
  })

  it('이름이 바뀌어 찾지 못하면 자치법규ID로 본문을 받아 새 이름으로 찾는다', async () => {
    const {service, ordinanceApiClient} = setup([
      {...SAVED, name: '천안시 옛 도시계획 조례'},
    ])
    ordinanceApiClient.findVersions.mockImplementation(
      async (name, _id, versionScope) =>
        name === LATEST.name && versionScope === '최신공포본' ? [LATEST] : [],
    )
    const saved = await service.collectNewOrdinanceVersions('2152964')
    expect(ordinanceApiClient.getLatestBody).toHaveBeenCalledWith('2152964')
    expect(saved.filter(Boolean)).toHaveLength(1)
  })

  const ABOLISHED = {...version('2196999', '2026-12-17'), revisionType: '폐지'}

  it('최신공포본에 없고 전체버전의 마지막이 폐지면, 본문 없이 폐지 행만 저장하고 실패하지 않는다', async () => {
    const {service, documentService, ordinanceApiClient, rows} = setup([SAVED])
    // 시행일을 모르는 옛 버전은 시행일자가 9999-12-31이다
    const unknown = {
      ...version('741644', '9999-12-31'),
      promulgationDate: '2006-09-29',
    }
    ordinanceApiClient.findVersions.mockImplementation(
      async (_name, _id, versionScope) =>
        versionScope === '최신공포본' ? [] : [ABOLISHED, unknown, OLD],
    )
    await service.collectNewOrdinanceVersions('2152964')
    expect(rows.has('2196999')).toBe(true)
    expect(documentService.saveVersions.mock.calls[0]![0]).toEqual([
      ABOLISHED,
      OLD,
    ])
    expect(ordinanceApiClient.getContent).not.toHaveBeenCalled()
    expect(ordinanceApiClient.getLatestBody).not.toHaveBeenCalled()
  })

  it('이미 저장한 폐지는 다시 저장하지 않는다', async () => {
    const {service, documentService, ordinanceApiClient} = setup([
      SAVED,
      ABOLISHED,
    ])
    ordinanceApiClient.findVersions.mockImplementation(
      async (_name, _id, versionScope) =>
        versionScope === '최신공포본' ? [] : [ABOLISHED, OLD],
    )
    await service.collectNewOrdinanceVersions('2152964')
    expect(documentService.saveVersions).not.toHaveBeenCalled()
  })

  it('폐지 뒤 다시 제정되면 폐지 행과 새 버전을 저장하고 새 버전의 본문만 받는다', async () => {
    const {service, ordinanceApiClient, rows} = setup([SAVED])
    const enacted = {...version('3000000', '2027-03-01'), revisionType: '제정'}
    ordinanceApiClient.findVersions.mockImplementation(
      async (_name, _id, versionScope) =>
        versionScope === '최신공포본' ? [enacted] : [enacted, ABOLISHED, OLD],
    )
    await service.collectNewOrdinanceVersions('2152964')
    expect([...rows.keys()].sort()).toEqual(['1932763', '2196999', '3000000'])
    expect(ordinanceApiClient.getContent.mock.calls).toEqual([['3000000']])
  })

  it('조회가 실패하면 폐지로 보지 않고 실패한다', async () => {
    const {service, documentService, ordinanceApiClient} = setup([SAVED])
    ordinanceApiClient.findVersions
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(new LawConnectionError())
    await expect(
      service.collectNewOrdinanceVersions('2152964'),
    ).rejects.toBeInstanceOf(LawConnectionError)
    expect(documentService.saveVersions).not.toHaveBeenCalled()
  })

  it('목록에서 끝내 찾지 못하면 변경 없음으로 넘기지 않고 실패한다', async () => {
    const {service, ordinanceApiClient} = setup([SAVED])
    ordinanceApiClient.findVersions.mockResolvedValue([])
    await expect(
      service.collectNewOrdinanceVersions('2152964'),
    ).rejects.toBeInstanceOf(LawNotFoundError)
  })
})

const lawItem = (
  법령일련번호: string,
  시행일자 = '20261217',
  overrides: Partial<LawSearchItem> = {},
): LawSearchItem => ({
  id: '1',
  현행연혁코드: '현행',
  법령일련번호,
  자법타법여부: '',
  법령상세링크: `/DRF/lawService.do?OC=KEY&amp;target=eflaw&amp;MST=${법령일련번호}`,
  법령명한글: '건축법',
  법령구분명: '법률',
  소관부처명: '국토교통부',
  공포번호: '21812',
  제개정구분명: '일부개정',
  소관부처코드: '1613000',
  법령ID: '009294',
  공동부령정보: '',
  시행일자,
  공포일자: '20260616',
  법령약칭명: '',
  ...overrides,
})

describe('LegalDocumentCollectorService.collectAbolition', () => {
  const abolished = lawItem('102', '20261217', {
    제개정구분명: '타법폐지',
    현행연혁코드: '연혁',
  })

  it('연혁의 마지막 버전이 폐지면 그 버전만 저장한다', async () => {
    const {service, documentService, lawApiClient} = setup()
    lawApiClient.searchAll.mockResolvedValue({
      items: [lawItem('100', '20260101'), abolished],
      isComplete: true,
    })
    await expect(service.collectAbolition('건축법')).resolves.toBe(true)
    expect(lawApiClient.searchAll).toHaveBeenCalledWith('건축법', ['연혁'])
    const [[versions]] = documentService.saveVersions.mock.calls
    expect(versions.map(({serialNo}) => serialNo)).toEqual(['102'])
  })

  it('마지막 버전이 폐지가 아니면 저장하지 않는다', async () => {
    const {service, documentService, lawApiClient} = setup()
    lawApiClient.searchAll.mockResolvedValue({
      items: [lawItem('103', '20270101'), abolished],
      isComplete: true,
    })
    await expect(service.collectAbolition('건축법')).resolves.toBe(false)
    expect(documentService.saveVersions).not.toHaveBeenCalled()
  })
})

describe('LegalDocumentCollectorService.collectLaw', () => {
  it('법령명이 정확히 일치하는 버전만 한 번씩 저장하고 상세링크에 인증키를 남기지 않는다', async () => {
    const {service, documents, documentService, lawApiClient} = setup()
    documents.find.mockResolvedValue([])
    lawApiClient.searchAll.mockResolvedValue({
      items: [
        lawItem('100'),
        lawItem('100'),
        lawItem('100', '20270101'),
        lawItem('200', '20261217', {법령명한글: '건축법 시행령'}),
      ],
      isComplete: true,
    })

    await service.collectLaw('건축법')
    const [[versions]] = documentService.saveVersions.mock.calls
    expect(
      versions.map(({serialNo, effectiveDate}) => [serialNo, effectiveDate]),
    ).toEqual([
      ['100', '2026-12-17'],
      ['100', '2027-01-01'],
    ])
    expect(versions[0]!.sourceUrl).not.toContain('KEY')
  })

  it('현행·시행예정에 없으면 연혁에서 폐지를 확인하고, 폐지가 아니면 실패한다', async () => {
    const {service, lawApiClient} = setup()
    await expect(service.collectLaw('건축법')).rejects.toBeInstanceOf(
      LawNotFoundError,
    )
    lawApiClient.searchAll.mockImplementation(async (_name, statuses) => ({
      items: statuses
        ? [lawItem('102', '20261217', {제개정구분명: '폐지'})]
        : [],
      isComplete: true,
    }))
    await expect(service.collectLaw('건축법')).resolves.toEqual([null])
  })

  it('목록을 일부만 받았으면 폐지로 보지 않고 실패한다', async () => {
    const {service, lawApiClient, documentService} = setup()
    lawApiClient.searchAll.mockResolvedValue({items: [], isComplete: false})
    await expect(service.collectLaw('건축법')).rejects.toBeInstanceOf(
      LawResponseError,
    )
    expect(lawApiClient.searchAll).toHaveBeenCalledTimes(1)

    // 현행·시행예정은 다 받았지만 연혁을 일부만 받은 경우
    lawApiClient.searchAll.mockImplementation(async (_name, statuses) => ({
      items: statuses
        ? [lawItem('102', '20261217', {제개정구분명: '폐지'})]
        : [],
      isComplete: !statuses,
    }))
    await expect(service.collectLaw('건축법')).rejects.toBeInstanceOf(
      LawResponseError,
    )
    expect(documentService.saveVersions).not.toHaveBeenCalled()
  })

  it('목록을 일부만 받았으면 받은 버전은 저장하고 실패로 알린다', async () => {
    const {service, lawApiClient, documentService} = setup()
    lawApiClient.searchAll.mockResolvedValue({
      items: [lawItem('100')],
      isComplete: false,
    })
    await expect(service.collectLaw('건축법')).rejects.toBeInstanceOf(
      LawResponseError,
    )
    expect(documentService.saveVersions).toHaveBeenCalledTimes(1)
  })

  it('시행 전에 시행일이 바뀐 버전은 있던 행의 시행일을 고치고, 정하지 못하면 실패로 알린다', async () => {
    const {service, documents, lawApiClient, update} = setup()
    const row = {
      id: '7',
      serialNo: '100',
      revisionType: '일부개정',
      contentFetchedAt: new Date(),
    }
    const old = {...row, effectiveDate: '2999-01-01'} as LegalDocument
    lawApiClient.searchAll.mockResolvedValue({
      items: [lawItem('100', '29990701')],
      isComplete: true,
    })
    documents.find.mockResolvedValue([old])
    await service.collectLaw('건축법')
    expect(update).toHaveBeenCalledWith(
      {id: '7'},
      {effectiveDate: '2999-07-01'},
    )

    const added = {...row, id: '8', effectiveDate: '2999-07-01'}
    documents.find.mockResolvedValue([old, added as LegalDocument])
    await expect(service.collectLaw('건축법')).rejects.toBeInstanceOf(
      LawResponseError,
    )
    expect(update).toHaveBeenCalledTimes(1)
    expect(Logger.prototype.warn).toHaveBeenCalledWith(
      expect.stringContaining(
        'legal_document.id 7, 법령일련번호 100, 저장된 시행일 2999-01-01',
      ),
    )
  })

  it('이름이 바뀔 법령의 새 이름 버전을 시행일이 바뀐 버전으로 보지 않는다', async () => {
    const {service, documents, lawApiClient} = setup()
    const renamed = {
      id: '8',
      name: '새 건축법',
      serialNo: '200',
      effectiveDate: '2999-09-09',
      revisionType: '일부개정',
      contentFetchedAt: new Date(),
    } as LegalDocument
    documents.find.mockImplementation(async ({where}) =>
      'name' in where && where.name === '건축법' ? [] : [renamed],
    )
    lawApiClient.searchAll.mockResolvedValue({
      items: [lawItem('100', '20261217')],
      isComplete: true,
    })
    await expect(service.collectLaw('건축법')).resolves.toEqual([])
  })

  it('일련번호가 같아도 법제처 목록에 없는 시행일의 버전은 본문을 받지 않는다', async () => {
    const {service, documents, documentService, lawApiClient} = setup()
    lawApiClient.searchAll.mockResolvedValue({
      items: [lawItem('100', '20261217')],
      isComplete: true,
    })
    const saved = {serialNo: '100', revisionType: '일부개정'}
    documents.find.mockResolvedValue([
      {...saved, effectiveDate: '2026-12-17', contentFetchedAt: new Date()},
      {...saved, effectiveDate: '2027-01-01', contentFetchedAt: null},
    ] as LegalDocument[])
    await expect(service.collectLaw('건축법')).resolves.toEqual([null])
    expect(documentService.saveContent).not.toHaveBeenCalled()
  })
})
