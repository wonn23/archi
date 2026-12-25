import {NotFound} from 'fejl'
import type {Repository} from 'typeorm'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {LawConnectionError} from '@/common/errors/law.error'
import {VworldConnectionError} from '@/common/errors/vworld.error'
import type {LawService} from '@/legal/law-open-api/law.service'
import type {OrdinanceService} from '@/legal/law-open-api/ordinance.service'
import type {OrdinanceVersion} from '@/legal/law-open-api/utils/ordinance'
import type {BuildingOrdinanceClause} from '@/regulation-limits/entities/building-ordinance-clause.entity'
import type {VworldService} from '@/vworld/vworld.service'
import type {HeightRegulationSnapshot} from './entities/height-regulation-snapshot.entity'
import {HeightRegulationsService} from './height-regulations.service'

const PNU = '4715010500102980003'

const ORDINANCE_ITEM = {
  자치법규ID: '2030001',
  시행일자: '20260101',
  공포일자: '20251226',
  공포번호: '3200',
  제개정구분명: '일부개정',
  자치법규상세링크: '',
  자치법규분야명: '',
  자치법규종류: '조례',
  참조데이터구분: '1',
  자치법규명: '김천시 건축 조례',
  자치법규일련번호: '1939689',
  지자체기관명: '경상북도 김천시',
}

const setup = (
  options: {
    characteristic?: {ldCodeNm: string} | null
    ordinanceItems?: unknown[]
    clauses?: unknown[]
    versions?: Partial<OrdinanceVersion>[]
  } = {},
) => {
  const {characteristic = {ldCodeNm: '경상북도 김천시 평화동'}} = options
  const {ordinanceItems = [ORDINANCE_ITEM], clauses = []} = options
  const {versions = []} = options
  const vworld = {
    getLandCharacteristics: vi.fn(async () => {
      if (!characteristic) throw new NotFound('없음')
      return characteristic
    }),
    getLandUsePlans: vi.fn(async () => {
      throw new NotFound('없음')
    }),
  }
  const law = {
    search: vi.fn(async ({keyword}: {keyword: string}) => ({
      totalCount: 1,
      items: [
        {법령명한글: keyword, 법령일련번호: '288701', 시행일자: '20261112'},
      ],
    })),
    getDetail: vi.fn(async ({articleNumber}: {articleNumber: string}) => ({
      법령: {
        조문: {
          조문단위: {
            조문번호: String(Number(articleNumber) / 100),
            조문여부: '조문',
            조문제목: '건축물의 높이 제한',
            항: [{항내용: '① 본문'}],
          },
        },
      },
    })),
  }
  const ordinance = {
    search: vi.fn(async () => ({
      totalCount: ordinanceItems.length,
      items: ordinanceItems,
    })),
    findVersions: vi.fn(async () => versions),
    getDetail: vi.fn(async (_params: {ordinanceSerialNo: string}) => ({
      LawService: {
        자치법규기본정보: {
          자치법규명: '김천시 건축 조례',
          자치법규일련번호: '1939689',
          공포번호: '제3200호',
          시행일자: '20260101',
        },
        조문: {
          조: [
            {
              조문여부: 'Y',
              조내용: '제36조 (일조 등의 확보를 위한 건축물의 높이 제한)① 본문',
            },
            {조문여부: 'Y', 조내용: '제2조(정의) 용어'},
          ],
        },
      },
    })),
  }
  const stored = new Map<string, HeightRegulationSnapshot>()
  const snapshots = {
    upsert: vi.fn(async (row: HeightRegulationSnapshot) => {
      stored.set(row.snapshotKey, row)
    }),
    findOneBy: vi.fn(
      async ({snapshotKey}: {snapshotKey: string}) =>
        stored.get(snapshotKey) ?? null,
    ),
  }
  const service = new HeightRegulationsService(
    vworld as unknown as VworldService,
    law as unknown as LawService,
    ordinance as unknown as OrdinanceService,
    snapshots as unknown as Repository<HeightRegulationSnapshot>,
    {
      find: vi.fn(async () => clauses),
    } as unknown as Repository<BuildingOrdinanceClause>,
  )
  return {service, vworld, law, ordinance, snapshots, stored}
}

describe('HeightRegulationsService', () => {
  it('관할 건축 조례의 층수·높이 조문과 건축법령 조문을 함께 돌려준다', async () => {
    const {service} = setup()
    const result = await service.getHeightRegulations({pnu: PNU})
    expect(result.address).toBe('경상북도 김천시 평화동')
    expect(result.jurisdiction).toBe('경상북도 김천시')
    expect(result.ordinance).toEqual({
      title: '김천시 건축 조례',
      effectiveFrom: '2026-01-01',
      promulgationNo: '제3200호',
    })
    expect(result.ordinanceArticles.map((item) => item.article)).toEqual([
      '제36조',
    ])
    expect(
      result.laws.map(({title, article}) => `${title} ${article}`),
    ).toEqual([
      '건축법 제60조',
      '건축법 제61조',
      '건축법 시행령 제82조',
      '건축법 시행령 제86조',
    ])
  })

  describe('시행 중인 건축 조례 선택', () => {
    // 최신공포본이 2027-02-01 시행이라 오늘(2026-12-24)은 시행 전이다
    const UPCOMING_ITEM = {
      ...ORDINANCE_ITEM,
      자치법규일련번호: '2181629',
      시행일자: '20270201',
      공포일자: '20261102',
      공포번호: '2990',
    }
    const old = (
      ordinanceSerialNo: string,
      effectiveDate: string,
      overrides: Partial<OrdinanceVersion> = {},
    ): Partial<OrdinanceVersion> => ({
      serialNo: ordinanceSerialNo,
      effectiveDate,
      promulgationDate: effectiveDate,
      promulgationNo: ordinanceSerialNo,
      revisionType: '일부개정',
      ...overrides,
    })

    beforeEach(() => {
      vi.useFakeTimers({
        now: new Date('2026-12-24T12:00:00+09:00'),
        toFake: ['Date'],
      })
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('최신공포본이 시행 전이면 시행 중인 버전의 조문을 쓰고 시행 예정을 알린다', async () => {
      const {service, ordinance} = setup({
        ordinanceItems: [UPCOMING_ITEM],
        // 9999-12-31은 법제처가 시행일을 모르는 옛 버전이다
        versions: [old('1', '9999-12-31'), old('1932763', '2024-05-17')],
      })
      const {notes, ordinanceArticles, ordinanceReviewNote} =
        await service.getHeightRegulations({
          pnu: PNU,
        })
      expect(ordinance.findVersions).toHaveBeenCalledWith(
        '김천시 건축 조례',
        '2030001',
        '전체버전',
        {},
      )
      expect(ordinance.getDetail).toHaveBeenCalledWith({
        ordinanceSerialNo: '1932763',
      })
      expect(ordinanceArticles).toHaveLength(1)
      expect(notes.join()).toContain('2027-02-01 시행 예정인 개정본')
      expect(ordinanceReviewNote).toBeUndefined()
      expect(notes.join()).not.toContain('9999')
    })

    it('먼저 공포된 버전이 나중에 시행됐으면 그 버전을 쓰고, 개정이 빠져 있을 수 있다고 알린다', async () => {
      const {service, ordinance} = setup({
        ordinanceItems: [
          {...ORDINANCE_ITEM, 시행일자: '20251226', 공포번호: '1692'},
        ],
        versions: [
          old('2085801', '2026-01-01', {promulgationDate: '2025-11-13'}),
        ],
      })
      const {notes, ordinanceReviewNote} = await service.getHeightRegulations({
        pnu: PNU,
      })
      expect(ordinance.findVersions).toHaveBeenCalledWith(
        '김천시 건축 조례',
        '2030001',
        '전체버전',
        {effectiveFrom: '20251226', effectiveTo: '99991231'},
      )
      expect(ordinance.getDetail).toHaveBeenCalledWith({
        ordinanceSerialNo: '2085801',
      })
      expect(notes.join()).toContain('공포 1692, 2025-12-26 시행')
      expect(ordinanceReviewNote).toContain('공포 1692, 2025-12-26 시행')
      expect(notes).toContain(ordinanceReviewNote)
    })

    it('시행일이 같은 두 버전은 나중에 공포된 것을 쓴다', async () => {
      const {service, ordinance} = setup({
        ordinanceItems: [UPCOMING_ITEM],
        versions: [
          old('8', '2026-07-01', {promulgationDate: '2026-06-20'}),
          old('7', '2026-07-01', {promulgationDate: '2026-05-01'}),
        ],
      })
      await service.getHeightRegulations({pnu: PNU})
      expect(ordinance.getDetail).toHaveBeenCalledWith({ordinanceSerialNo: '8'})
    })

    it('시행 중인 버전이 없거나 폐지됐으면 조문을 보여 주지 않고 확인하라고 알린다', async () => {
      for (const versions of [
        [],
        [
          old('5', '2020-01-01'),
          old('6', '2026-12-17', {revisionType: '폐지'}),
        ],
      ]) {
        const {service, ordinance} = setup({
          ordinanceItems: [UPCOMING_ITEM],
          versions,
        })
        const result = await service.getHeightRegulations({pnu: PNU})
        expect(result.ordinance).toBeNull()
        expect(result.ordinanceArticles).toEqual([])
        expect(result.notes.join()).toContain('직접 확인해야 합니다')
        expect(ordinance.getDetail).not.toHaveBeenCalled()
      }
    })

    it('시행 전인 폐지는 폐지 예정이라고 알린다', async () => {
      const {service} = setup({
        ordinanceItems: [{...UPCOMING_ITEM, 제개정구분명: '폐지'}],
        versions: [old('1932763', '2024-05-17')],
      })
      const {ordinance, notes} = await service.getHeightRegulations({pnu: PNU})
      expect(ordinance).not.toBeNull()
      expect(notes.join()).toContain('2027-02-01에 폐지될 예정')
    })

    it('버전 조회가 실패했고 저장해 둔 조문이 시행 전 것이면 보여 주지 않는다', async () => {
      const first = setup()
      await first.service.getHeightRegulations({pnu: PNU})
      const {service, ordinance, stored} = setup({
        ordinanceItems: [UPCOMING_ITEM],
      })
      const row = first.stored.get('ordinance:경상북도 김천시')!
      const payload = structuredClone(row.payload) as {
        found: {ordinance: {effectiveFrom: string}}
      }
      payload.found.ordinance.effectiveFrom = '2027-02-01'
      stored.set(row.snapshotKey, {...row, payload})
      ordinance.findVersions.mockRejectedValue(new LawConnectionError())
      const result = await service.getHeightRegulations({pnu: PNU})
      expect(result.ordinance).toBeNull()
      expect(result.ordinanceArticles).toEqual([])
      expect(result.failures.join()).toContain('시행 중인 버전이 아니라')
    })

    it('저장한 뒤 예정됐던 개정본이 시행됐으면 저장본을 보여 주지 않는다', async () => {
      const first = setup({
        ordinanceItems: [UPCOMING_ITEM],
        versions: [old('1932763', '2024-05-17')],
      })
      await first.service.getHeightRegulations({pnu: PNU})
      first.ordinance.search.mockRejectedValue(new LawConnectionError())
      vi.setSystemTime(new Date('2027-01-31T12:00:00+09:00'))
      const before = await first.service.getHeightRegulations({pnu: PNU})
      expect(before.ordinanceArticles).toHaveLength(1)
      vi.setSystemTime(new Date('2027-02-01T12:00:00+09:00'))
      const after = await first.service.getHeightRegulations({pnu: PNU})
      expect(after.ordinanceArticles).toEqual([])
    })
  })

  it('법령 본문은 법령일련번호와 시행일자를 함께 넘겨 받는다', async () => {
    const {service, law} = setup()
    await service.getHeightRegulations({pnu: PNU})
    expect(law.getDetail).toHaveBeenCalledWith({
      lawSerialNo: '288701',
      effectiveDate: '20261112',
      articleNumber: '006000',
    })
  })

  it('대지 정보가 없으면 법정동명 없이 건축법령 조문만 돌려주고 사유를 남긴다', async () => {
    const {service, ordinance} = setup({characteristic: null})
    const result = await service.getHeightRegulations({pnu: PNU})
    expect(result.address).toBeNull()
    expect(result.ordinance).toBeNull()
    expect(result.laws).toHaveLength(4)
    expect(result.notes.join()).toContain('법정동명을 읽지 못해')
    expect(ordinance.search).not.toHaveBeenCalled()
  })

  it('관할 조례를 찾지 못하면 사유를 남긴다', async () => {
    const {service} = setup({ordinanceItems: []})
    const result = await service.getHeightRegulations({pnu: PNU})
    expect(result.ordinance).toBeNull()
    expect(result.ordinanceArticles).toEqual([])
    expect(result.notes.join()).toContain(
      '관할하는 건축 조례를 찾지 못했습니다',
    )
  })

  it('조회 범위와 도시관리계획 제외를 항상 알린다', async () => {
    const {service} = setup()
    const {notes} = await service.getHeightRegulations({pnu: PNU})
    expect(notes.join()).toContain('빠졌을 수 있습니다')
    expect(notes.join()).toContain('지구단위계획')
  })

  it('같은 지자체를 다시 조회하면 법제처를 다시 부르지 않는다', async () => {
    const {service, ordinance} = setup()
    await service.getHeightRegulations({pnu: PNU})
    await service.getHeightRegulations({pnu: PNU})
    expect(ordinance.search).toHaveBeenCalledTimes(1)
    expect(ordinance.getDetail).toHaveBeenCalledTimes(1)
  })

  /** 법제처가 응답하지 않는 상황 */
  const lawDown = async () => {
    throw new LawConnectionError(undefined, {reason: 'TimeoutError'})
  }

  it('법제처가 응답하지 않으면 저장해 둔 조문을 받은 날짜와 함께 돌려준다', async () => {
    const first = setup()
    await first.service.getHeightRegulations({pnu: PNU})
    expect(first.stored.size).toBe(5)

    const {service, law, ordinance, stored} = setup()
    for (const [key, row] of first.stored) {
      // 한국 시간으로는 12월 23일이다
      stored.set(key, {...row, fetchedAt: new Date('2026-12-22T16:00:00Z')})
    }
    law.search.mockImplementation(lawDown)
    ordinance.search.mockImplementation(lawDown)
    const result = await service.getHeightRegulations({pnu: PNU})
    expect(result.laws).toHaveLength(4)
    expect(result.ordinance?.title).toBe('김천시 건축 조례')
    expect(
      [...result.laws, ...result.ordinanceArticles].map(
        ({storedAt}) => storedAt,
      ),
    ).toEqual(Array(5).fill('2026-12-23'))
    expect(result.failures).toHaveLength(5)
    expect(result.failures.join()).toContain('2026-12-23에 받은 조문')
  })

  it('일부만 실패하고 저장본도 없으면 받은 조문만 돌려주고 빠진 것을 알린다', async () => {
    const {service, law, ordinance} = setup()
    const getDetail = law.getDetail.getMockImplementation()!
    law.getDetail.mockImplementation(async (params) =>
      params.articleNumber === '006100' ? lawDown() : getDetail(params),
    )
    ordinance.getDetail.mockImplementation(lawDown)
    const result = await service.getHeightRegulations({pnu: PNU})
    expect(result.laws.map(({article}) => article)).toEqual([
      '제60조',
      '제82조',
      '제86조',
    ])
    expect(result.laws.every(({storedAt}) => storedAt === null)).toBe(true)
    expect(result.ordinanceArticles).toEqual([])
    expect(result.failures).toHaveLength(2)
    expect(result.failures.join()).toContain('건축법 제61조')
  })

  it('실패한 뒤 다시 조회하면 법제처를 다시 부른다', async () => {
    const {service, ordinance} = setup()
    ordinance.getDetail.mockImplementationOnce(lawDown)
    const failed = await service.getHeightRegulations({pnu: PNU})
    const retried = await service.getHeightRegulations({pnu: PNU})
    expect(failed.failures).toHaveLength(1)
    expect(retried.failures).toEqual([])
    expect(retried.ordinanceArticles).toHaveLength(1)
  })

  it('하나도 얻지 못하면 연결 오류로 응답한다', async () => {
    const {service, law, ordinance} = setup()
    law.search.mockImplementation(lawDown)
    ordinance.search.mockImplementation(lawDown)
    await expect(service.getHeightRegulations({pnu: PNU})).rejects.toThrow(
      LawConnectionError,
    )
  })

  it('브이월드가 응답하지 않아도 건축법령 조문은 돌려준다', async () => {
    const {service, vworld} = setup()
    const down = async () => {
      throw new VworldConnectionError()
    }
    vworld.getLandCharacteristics.mockImplementation(down)
    vworld.getLandUsePlans.mockImplementation(down)
    const result = await service.getHeightRegulations({pnu: PNU})
    expect(result.address).toBeNull()
    expect(result.laws).toHaveLength(4)
    expect(result.failures).toHaveLength(2)
  })

  it('저장에 실패해도 받은 조문은 돌려준다', async () => {
    const {service, snapshots} = setup()
    snapshots.upsert.mockRejectedValue(new Error('DB 끊김'))
    const result = await service.getHeightRegulations({pnu: PNU})
    expect(result.laws).toHaveLength(4)
    expect(result.failures).toEqual([])
  })

  it('외부 API 오류가 아닌 예외는 숨기지 않는다', async () => {
    const {service, law} = setup()
    law.search.mockRejectedValue(new TypeError('코드 오류'))
    await expect(service.getHeightRegulations({pnu: PNU})).rejects.toThrow(
      TypeError,
    )
  })
})
