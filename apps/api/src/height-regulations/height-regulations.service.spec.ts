import {NotFound} from 'fejl'
import {describe, expect, it, vi} from 'vitest'
import type {LawService} from '@/law/law.service'
import type {OrdinanceService} from '@/ordinance/ordinance.service'
import type {VworldService} from '@/vworld/vworld.service'
import {HeightRegulationsService} from './height-regulations.service'

const PNU = '4715010500102980003'

const ORDINANCE_ITEM = {
  자치법규명: '김천시 건축 조례',
  자치법규일련번호: '1939689',
  지자체기관명: '경상북도 김천시',
}

const setup = (
  options: {
    characteristic?: {ldCodeNm: string} | null
    ordinanceItems?: unknown[]
  } = {},
) => {
  const {characteristic = {ldCodeNm: '경상북도 김천시 평화동'}} = options
  const {ordinanceItems = [ORDINANCE_ITEM]} = options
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
    getDetail: vi.fn(async () => ({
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
  const service = new HeightRegulationsService(
    vworld as unknown as VworldService,
    law as unknown as LawService,
    ordinance as unknown as OrdinanceService,
  )
  return {service, vworld, law, ordinance}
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
})
