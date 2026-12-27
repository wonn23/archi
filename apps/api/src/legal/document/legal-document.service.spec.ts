import type {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import type {Provision} from '@/legal/document/utils/provision'
import {type EntityManager, In, Not, type Repository} from 'typeorm'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {
  type DocumentContents,
  type DocumentVersion,
  LegalDocumentService,
} from './legal-document.service'

const provision = (
  kind: Provision['kind'],
  path: string,
  parentPath: string | null = null,
): Provision => ({
  kind,
  path,
  parentPath,
  title: null,
  text: path,
  contentHash: `해시 ${path}`,
  isDeleted: false,
  files: null,
  isFileVerified: null,
})

const ITEM = provision('호', '제1조제1항제1호', '제1조제1항')

const contents = (provisions: Provision[]): DocumentContents => ({
  provisions,
  unsplitPaths: [],
  rawResponse: {조문: {}},
})

const CONTENTS = contents([
  provision('장', '제1장'),
  provision('절', '제1장제1절', '제1장'),
  provision('조', '제1조'),
  provision('항', '제1조제1항', '제1조'),
  ITEM,
  provision('부칙', '부칙 1'),
])

const DOCUMENT = {
  id: '7',
  name: '천안시 도시계획 조례',
  effectiveDate: '2024-05-17',
  localGovernment: '충청남도 천안시',
} as LegalDocument

const setup = (stored: object[] = [], affected = 1) => {
  let nextId = 100
  const insertSources = {
    insert: () => insertSources,
    into: () => insertSources,
    values: vi.fn((_sources: object[]) => insertSources),
    orIgnore: () => insertSources,
    execute: async () => undefined,
  }
  const manager = {
    createQueryBuilder: () => insertSources,
    update: vi.fn(async () => ({affected})),
    query: vi.fn(async (_sql: string, _values: unknown[][]) => undefined),
    getRepository: () => repository,
  }
  const repository = {
    find: async () => stored,
    update: vi.fn(async () => undefined),
    upsert: vi.fn(async () => undefined),
    insert: vi.fn(async (rows: Record<string, unknown>[]) => ({
      identifiers: rows.map(() => ({id: nextId++})),
    })),
  }
  const service = new LegalDocumentService({
    manager: {
      transaction: (run: (manager: EntityManager) => Promise<unknown>) =>
        run(manager as unknown as EntityManager),
    },
  } as unknown as Repository<LegalDocument>)
  const inserted = () =>
    repository.insert.mock.calls.flatMap(([rows]) =>
      rows.map(({path, parentId, documentId}) => [path, parentId, documentId]),
    )
  return {service, manager, repository, inserted, insertSources}
}

describe('LegalDocumentService.saveVersions', () => {
  it('법령은 일련번호와 시행일로, 자치법규는 일련번호로 중복을 빼고 저장한다', async () => {
    const {service, repository} = setup()
    const version = (
      kind: '법령' | '자치법규',
      serialNo: string,
      effectiveDate: string,
    ) => ({kind, serialNo, effectiveDate}) as DocumentVersion
    await service.saveVersions([
      version('법령', '1', '2026-01-01'),
      version('법령', '1', '2027-01-01'),
      version('자치법규', '1', '2026-01-01'),
      version('자치법규', '1', '2027-01-01'),
    ])
    const calls = repository.upsert.mock.calls as unknown as [
      object[],
      string[],
    ][]
    expect(calls.map(([rows]) => rows.length)).toEqual([2, 1])
    expect(calls[0]![1]).toEqual(['kind', 'serialNo', 'effectiveDate'])
    // 법제처가 시행일을 고친 자치법규는 있던 행의 시행일을 고친다
    expect(repository.update.mock.calls).toEqual([
      [
        {
          kind: '자치법규',
          serialNo: '1',
          effectiveDate: Not('2026-01-01'),
        },
        {effectiveDate: '2026-01-01'},
      ],
    ])
  })
})

describe('LegalDocumentService가 관리하는 법 목록', () => {
  it('버전을 넣기 전에 그 법을 한 번만 넣는다', async () => {
    const {service, repository, insertSources} = setup()
    const law = {kind: '법령', sourceId: '10', name: '건축법'} as const
    await service.saveVersions([
      {...law, serialNo: '1', effectiveDate: '2026-01-01'} as DocumentVersion,
      {...law, serialNo: '2', effectiveDate: '2027-01-01'} as DocumentVersion,
    ])
    expect(insertSources.values.mock.calls).toEqual([
      [[{...law, localGovernment: null}]],
    ])
    expect(insertSources.values.mock.invocationCallOrder[0]).toBeLessThan(
      repository.upsert.mock.invocationCallOrder[0]!,
    )
  })

  it('이름이 바뀐 법은 시행 중인 버전의 이름으로 맞춘다', async () => {
    const version = (name: string, effectiveDate: string) => ({
      id: effectiveDate,
      kind: '자치법규',
      sourceId: '20',
      name,
      localGovernment: '경상북도 김천시',
      effectiveDate,
      promulgationDate: effectiveDate,
      revisionType: '일부개정',
      lawStatus: '시행중',
    })
    const {service, manager} = setup([
      version('옛 조례', '2020-01-01'),
      version('새 조례', '2021-01-01'),
      version('시행 전 조례', '2999-01-01'),
    ])
    await service.refreshStatuses()
    expect(manager.query).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE "legal_source"'),
      [['자치법규'], ['20'], ['새 조례'], ['경상북도 김천시']],
    )
  })
})

describe('LegalDocumentService의 시행 상태', () => {
  beforeEach(() => {
    // 한국 시간 2027-02-01 00:30. UTC로는 아직 1월 31일이다
    vi.useFakeTimers({now: new Date('2027-01-31T15:30:00Z')})
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const saved = (
    id: string,
    sourceId: string,
    effectiveDate: string,
    lawStatus: string,
    kind = '자치법규',
  ) => ({
    id,
    kind,
    sourceId,
    effectiveDate,
    promulgationDate: effectiveDate,
    revisionType: '일부개정',
    lawStatus,
  })

  it('한국 날짜로 계산해 달라진 행만 고친다', async () => {
    const {service, repository} = setup([
      saved('1', '10', '2024-05-17', '시행중'),
      saved('2', '10', '2027-02-01', '시행예정'),
      saved('3', '20', '2024-05-17', '시행중'),
      // 종류가 다르면 sourceId가 같아도 다른 문서다
      saved('4', '20', '2025-05-17', '시행중', '법령'),
    ])
    await expect(service.refreshStatuses()).resolves.toBe(2)
    expect(repository.update.mock.calls).toEqual([
      [{id: In(['1'])}, {lawStatus: '시행종료'}],
      [{id: In(['2'])}, {lawStatus: '시행중'}],
    ])
  })

  it('버전을 저장하면 같은 문서의 앞 버전 상태도 고친다', async () => {
    const {service, repository} = setup([
      saved('1', '10', '2024-05-17', '시행중'),
      saved('2', '10', '2027-02-01', '시행예정'),
    ])
    await service.saveVersions([
      {
        kind: '법령',
        sourceId: '10',
        serialNo: '2',
        effectiveDate: '2027-02-01',
      } as DocumentVersion,
    ])
    expect(repository.update.mock.calls).toEqual([
      [{id: In(['1'])}, {lawStatus: '시행종료'}],
      [{id: In(['2'])}, {lawStatus: '시행중'}],
    ])
  })
})

describe('LegalDocumentService.saveContent', () => {
  it('상위 행을 먼저 넣고 아래 행이 그 id를 가리킨다', async () => {
    const {service, inserted} = setup()
    await expect(
      service.saveContent(DOCUMENT, CONTENTS),
    ).resolves.toMatchObject({provisionCount: 6})
    expect(inserted()).toEqual([
      ['제1장', null, '7'],
      ['제1조', null, '7'],
      ['부칙 1', null, '7'],
      ['제1장제1절', '100', '7'],
      ['제1조제1항', '101', '7'],
      ['제1조제1항제1호', '104', '7'],
    ])
  })

  it('그사이 다른 실행이 저장했으면 조문을 넣지 않는다', async () => {
    const {service, inserted} = setup([], 0)
    await expect(service.saveContent(DOCUMENT, CONTENTS)).resolves.toBeNull()
    expect(inserted()).toEqual([])
  })
})

describe('LegalDocumentService.fillContent', () => {
  const stored = [
    {id: '1', kind: '조', path: '제1조', contentHash: '해시 제1조'},
    {id: '2', kind: '항', path: '제1조제1항', contentHash: '해시 제1조제1항'},
    {
      id: '3',
      kind: '호',
      path: '제1조제1항제1호',
      contentHash: '해시 제1조제1항제1호',
    },
  ]

  it('있던 조문은 그대로 두고 빠진 장·절·부칙만 넣는다', async () => {
    const {service, manager, inserted} = setup(stored)
    await expect(service.fillContent(DOCUMENT, CONTENTS)).resolves.toEqual({
      addedCount: 3,
      mismatchedPaths: [],
    })
    expect(inserted().map(([path]) => path)).toEqual([
      '제1장',
      '부칙 1',
      '제1장제1절',
    ])
    const [sql, [ids, sortOrders]] = manager.query.mock.calls[0]!
    expect([ids, sortOrders]).toEqual([
      ['1', '2', '3'],
      [2, 3, 4],
    ])
    expect(sql).not.toMatch(/"(?:path|text|contentHash|parentId)" =/)
  })

  it('예전에 빠뜨린 별표는 새로 넣는다', async () => {
    const {service, inserted} = setup(stored.slice(0, 1))
    const annexed = contents([
      provision('조', '제1조'),
      provision('별표', '별표 1'),
    ])
    await expect(service.fillContent(DOCUMENT, annexed)).resolves.toEqual({
      addedCount: 1,
      mismatchedPaths: [],
    })
    expect(inserted()).toEqual([['별표 1', null, '7']])
  })

  it('다시 받은 조문이 저장된 것과 다르면 아무것도 고치지 않는다', async () => {
    const {service, manager, inserted} = setup(stored)
    const changed = contents([
      provision('조', '제1조'),
      provision('항', '제1조제1항', '제1조'),
      {...ITEM, contentHash: '다른 해시'},
      provision('조', '제2조'),
    ])
    await expect(service.fillContent(DOCUMENT, changed)).resolves.toEqual({
      addedCount: 0,
      mismatchedPaths: ['제1조제1항제1호', '제2조'],
    })
    expect(manager.query).not.toHaveBeenCalled()
    expect(manager.update).not.toHaveBeenCalled()
    expect(inserted()).toEqual([])
  })
})
