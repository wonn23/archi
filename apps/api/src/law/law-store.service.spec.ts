import {LawResponseError} from '@/common/errors/law.error'
import type {DataSource} from 'typeorm'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import type {AnnexParserService} from './annex-parser.service'
import type {LawFileStoreService} from './law-file-store.service'
import {LawStoreService} from './law-store.service'

const toVersion = (
  promulgationNo: string,
  promulgatedDate: string,
  effectiveDate: string,
) => ({
  serialNo: promulgationNo,
  name: '예산군 군계획 조례',
  promulgationNo,
  promulgatedDate,
  effectiveDate,
  revisionType: '일부개정',
})

const NO_3168 = toVersion('3168', '2026-11-12', '2026-12-31')
const NO_3188 = toVersion('3188', '2026-12-15', '2026-12-15')

/** 두 버전의 본문을 이미 저장한 법에서, 목록에 제3188호만 넘겨 저장한다 */
const saveOnly3188 = (officialId: string) => {
  const saved = [NO_3168, NO_3188].map((version, index) => ({
    ...version,
    id: String(index),
    contentSavedAt: new Date(),
  }))
  const manager = {
    upsert: async () => undefined,
    findOneByOrFail: async () => ({id: '5'}),
    findBy: async () => saved,
    find: async () => saved.map(({id}) => ({lawVersionId: id})),
  }
  const db = {
    transaction: (run: (value: typeof manager) => unknown) => run(manager),
    getRepository: () => ({find: async () => []}),
  }
  const service = new LawStoreService(
    {} as LawFileStoreService,
    db as unknown as DataSource,
    {} as AnnexParserService,
  )
  const {name} = NO_3188
  const versions = [NO_3188]
  return service.save(
    {kind: '자치법규', officialId, name, versions, history: versions},
    vi.fn(),
  )
}

const UPCOMING = toVersion('3200', '2026-12-20', '2027-03-01')

const isUpToDate = (params: {
  saved: object[]
  latest: (typeof NO_3188)[]
  lastError?: string | null
}) => {
  const {saved, latest, lastError = null} = params
  const db = {
    getRepository: () => ({
      findOneByOrFail: async () => ({id: '5', lastError}),
      findBy: async () => saved,
    }),
  }
  const service = new LawStoreService(
    {} as LawFileStoreService,
    db as unknown as DataSource,
    {} as AnnexParserService,
  )
  return service.isUpToDate('5', latest)
}

describe('LawStoreService.isUpToDate', () => {
  const withContent = (version: object) => ({
    ...version,
    contentSavedAt: new Date(),
  })

  beforeEach(() => {
    vi.useFakeTimers({now: new Date('2026-12-29T03:00:00Z')})
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('최신공포본의 본문을 모두 저장했고 지난 확인이 성공했으면 참이다', async () => {
    const saved = [withContent(NO_3188)]
    expect(await isUpToDate({saved, latest: [NO_3188]})).toBe(true)
  })

  it('지난 확인이 실패했으면 최신공포본을 저장했어도 거짓이다', async () => {
    const saved = [withContent(NO_3188)]
    const lastError = '시행 예정이던 버전이 법제처 목록에서 빠졌습니다'
    expect(await isUpToDate({saved, latest: [NO_3188], lastError})).toBe(false)
  })

  it('저장한 시행 예정 버전이 최신공포본에 없으면 거짓이다', async () => {
    const saved = [NO_3188, UPCOMING].map(withContent)
    expect(await isUpToDate({saved, latest: [NO_3188]})).toBe(false)
    expect(await isUpToDate({saved, latest: [NO_3188, UPCOMING]})).toBe(true)
  })

  it('최신공포본이 없거나 본문을 저장하지 않았으면 거짓이다', async () => {
    const saved = [{...NO_3188, contentSavedAt: null}]
    expect(await isUpToDate({saved, latest: [NO_3188]})).toBe(false)
    expect(await isUpToDate({saved: [], latest: []})).toBe(false)
  })
})

describe('LawStoreService.save', () => {
  beforeEach(() => {
    vi.useFakeTimers({now: new Date('2026-12-29T03:00:00Z')})
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('시행 예정이던 버전이 목록에서 빠지면 알린다', async () => {
    await expect(saveOnly3188('100')).rejects.toThrow(LawResponseError)
  })

  it('지난 것으로 정한 버전은 시행 전에 목록에 없어도 알리지 않는다', async () => {
    await expect(saveOnly3188('2096657')).resolves.toMatchObject({
      lawId: '5',
      versionCount: 1,
    })
  })
})
