import type {ConfigService} from '@nestjs/config'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {
  LawConfigError,
  LawResponseError,
  LawResultError,
} from '@/common/errors/law.error'
import type {OrdinanceSearchItem} from '@/law-open-api/utils/ordinance'
import {OrdinanceApiClient} from './ordinance-api.client'

const item = (
  자치법규일련번호: string,
  자치법규ID = `ID${자치법규일련번호}`,
): OrdinanceSearchItem => ({
  id: '1',
  자치법규ID,
  자치법규일련번호,
  자치법규명: '서울특별시 도시계획 조례',
  자치법규분야명: '',
  자치법규종류: '조례',
  자치법규상세링크: `/DRF/lawService.do?OC=KEY&target=ordin&MST=${자치법규일련번호}`,
  지자체기관명: '서울특별시',
  공포번호: '09001',
  제개정구분명: '일부개정',
  참조데이터구분: '',
  시행일자: '20260101',
  공포일자: '20251231',
})

const page = (law: OrdinanceSearchItem[], totalCnt = law.length) => ({
  OrdinSearch: {resultCode: '00', totalCnt: String(totalCnt), law},
})

// 법제처 호출은 fetch를 모의해 응답 본문을 차례로 돌려준다
const setup = (bodies: unknown[], {hasKey = true} = {}) => {
  const fetchMock = vi.fn(
    async (_url: string) => new Response(JSON.stringify(bodies.shift())),
  )
  vi.stubGlobal('fetch', fetchMock)
  const config = {
    get: vi.fn(() => (hasKey ? 'KEY' : undefined)),
  } as unknown as ConfigService
  return {service: new OrdinanceApiClient(config), fetchMock}
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('OrdinanceApiClient.searchAll', () => {
  it('지자체와 최신공포본(nw=1)으로 좁혀 모든 페이지를 받는다', async () => {
    const serialNos = Array.from({length: 101}, (_, index) => String(index))
    const items = serialNos.map((serialNo) => item(serialNo))
    const {service, fetchMock} = setup([
      page(items.slice(0, 100), 101),
      page(items.slice(100), 101),
    ])

    const found = await service.searchAll(
      {keyword: '도시계획', orgCode: '6110000'},
      '최신공포본',
    )

    expect(found.map((one) => one.자치법규일련번호)).toEqual(serialNos)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    const {searchParams} = new URL(fetchMock.mock.calls[0][0])
    expect(searchParams.get('nw')).toBe('1')
    expect(searchParams.get('org')).toBe('6110000')
  })

  it('전체 건수보다 적게 받고 끝나면 일부만 돌려주지 않고 실패한다', async () => {
    const {service} = setup([page([item('1')], 101), page([], 101)])
    await expect(
      service.searchAll({keyword: '도시계획'}, '전체버전'),
    ).rejects.toThrow(LawResponseError)
  })

  it('목록 조회가 실패하면 법제처 오류를 던진다', async () => {
    const {service} = setup([{result: '실패', msg: '인증 실패'}])
    await expect(
      service.searchAll({keyword: '도시계획'}, '최신공포본'),
    ).rejects.toThrow(LawResultError)
  })

  it('인증키가 없으면 호출하지 않고 설정 오류를 던진다', async () => {
    const {service, fetchMock} = setup([], {hasKey: false})

    await expect(
      service.searchAll({keyword: '도시'}, '최신공포본'),
    ).rejects.toThrow(LawConfigError)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('OrdinanceApiClient.findVersions', () => {
  it('자치법규ID가 같은 버전만 한 번씩 준다', async () => {
    const {service} = setup([
      page([item('1', '1001'), item('1', '1001'), item('2', '2002')]),
    ])
    const versions = await service.findVersions('도시계획', '1001', '전체버전')
    expect(versions.map(({serialNo}) => serialNo)).toEqual(['1'])
  })
})
