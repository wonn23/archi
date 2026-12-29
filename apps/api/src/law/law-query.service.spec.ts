import type {Repository} from 'typeorm'
import {describe, expect, it} from 'vitest'
import type {LawVersionProvision} from './entities/law-version-provision.entity'
import type {LawVersion} from './entities/law-version.entity'
import type {Law} from './entities/law.entity'
import {LawQueryService} from './law-query.service'
import {DELETED_HASH} from './utils/provision-draft'

const VERSION = {
  id: '70',
  lawId: '7',
  law: {kind: '자치법규', officialId: '1'},
  promulgationNo: '1',
  serialNo: '2085801',
  effectiveDate: '2026-01-01',
  promulgatedDate: '2025-11-13',
  revisionType: '일부개정',
  contentSavedAt: new Date(),
}

const createService = (repositories: {
  laws?: object
  versions?: object
  provisions?: object
}) => {
  const {laws, versions, provisions} = repositories
  return new LawQueryService(
    laws as Repository<Law>,
    versions as Repository<LawVersion>,
    provisions as Repository<LawVersionProvision>,
  )
}

const findCurrent = async (
  versions: object[],
  referenceDate = '2026-12-28',
  law = {kind: '자치법규', officialId: '1'},
) => {
  const service = createService({
    laws: {findBy: async () => [{id: '7', ...law}]},
    versions: {find: async () => versions},
  })
  const [found] = await service.findCurrentLaws({}, referenceDate)
  return found
}

describe('LawQueryService', () => {
  it('기준일에 시행 중인 버전과 시행 예정인 버전을 돌려준다', async () => {
    const found = await findCurrent([
      {...VERSION, id: '72', effectiveDate: '2027-02-01'},
      VERSION,
    ])
    expect(found?.version.id).toBe('70')
    expect(found?.sourceUrl).toContain('ordinSeq=2085801')
    expect(found?.upcoming.map(({id}) => id)).toEqual(['72'])
    expect(found?.overtaken).toBeNull()
  })

  it('나중에 공포됐지만 먼저 시행된 버전을 알린다', async () => {
    const found = await findCurrent([
      VERSION,
      {
        ...VERSION,
        id: '71',
        effectiveDate: '2025-12-26',
        promulgatedDate: '2025-12-26',
      },
    ])
    expect(found?.version.id).toBe('70')
    expect(found?.overtaken?.id).toBe('71')
  })

  it('지난 것으로 보기로 한 버전은 시행 중으로도 시행 예정으로도 알리지 않는다', async () => {
    const law = {kind: '자치법규', officialId: '2041406'}
    const versions = [
      {...VERSION, law, promulgationNo: '1673'},
      {
        ...VERSION,
        law,
        id: '71',
        promulgationNo: '1692',
        effectiveDate: '2025-12-26',
        promulgatedDate: '2025-12-26',
      },
    ]
    for (const date of ['2025-12-28', '2026-12-28']) {
      const found = await findCurrent(versions, date, law)
      expect(found?.version.id).toBe('71')
      expect(found?.upcoming).toEqual([])
      expect(found?.overtaken).toBeNull()
    }
  })

  it.each([
    ['폐지됐으면', {revisionType: '폐지'}],
    ['본문을 저장하지 않았으면', {contentSavedAt: null}],
    ['시행 전이면', {effectiveDate: '2027-02-01'}],
  ])('시행 중인 버전이 %s 뺀다', async (_name, values) => {
    expect(await findCurrent([{...VERSION, ...values}])).toBeUndefined()
  })

  it('삭제된 자리는 조문 목록에서 뺀다', async () => {
    const text = {title: '', body: '글', items: [], files: []}
    const rows = [
      {provision: {path: '제1조'}, text: {...text, contentHash: 'a'}},
      {provision: {path: '제2조'}, text: {...text, contentHash: DELETED_HASH}},
    ]
    const service = createService({provisions: {find: async () => rows}})
    const provisions = await service.findProvisions('70')
    expect(provisions.map(({path}) => path)).toEqual(['제1조'])
  })
})
