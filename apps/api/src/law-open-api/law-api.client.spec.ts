import type {ConfigService} from '@nestjs/config'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {LawConfigError} from '@/common/errors/law.error'
import type {LawSearchItem} from '@/law-open-api/utils/law'
import {LawApiClient} from './law-api.client'

const item = (
  법령명한글: string,
  법령일련번호: string,
  시행일자 = '20261217',
): LawSearchItem => ({
  id: '1',
  현행연혁코드: '현행',
  법령일련번호,
  자법타법여부: '',
  법령상세링크: `/DRF/lawService.do?OC=KEY&amp;target=eflaw&amp;MST=${법령일련번호}&amp;efYd=${시행일자}`,
  법령명한글,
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
})

const page = (law: LawSearchItem[], totalCnt = law.length) => ({
  LawSearch: {
    resultCode: '00',
    resultMsg: 'success',
    totalCnt: String(totalCnt),
    law,
  },
})

// 법제처 호출은 fetch를 모의해 응답 본문을 차례로 돌려준다
const setup = (bodies: unknown[], {hasKey = true} = {}) => {
  const fetchMock = vi.fn(
    async () => new Response(JSON.stringify(bodies.shift())),
  )
  vi.stubGlobal('fetch', fetchMock)
  const config = {
    get: vi.fn(() => (hasKey ? 'KEY' : undefined)),
  } as unknown as ConfigService
  return {service: new LawApiClient(config), fetchMock}
}

const requestedUrl = (fetchMock: ReturnType<typeof vi.fn>, call: number) =>
  new URL(fetchMock.mock.calls[call][0] as string)

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('LawApiClient.searchAll', () => {
  it('전체 건수가 한 페이지(100건)를 넘으면 다음 페이지까지 받는다', async () => {
    const first = Array.from({length: 100}, (_, i) =>
      item('건축법 시행령', String(1000 + i)),
    )
    const {service, fetchMock} = setup([
      page(first, 101),
      page([item('건축법', '100')], 101),
    ])

    const {items, isComplete} = await service.searchAll('건축법')

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(requestedUrl(fetchMock, 0).searchParams.get('nw')).toBe('2,3')
    expect(requestedUrl(fetchMock, 0).searchParams.get('page')).toBe('1')
    expect(requestedUrl(fetchMock, 1).searchParams.get('page')).toBe('2')
    expect(requestedUrl(fetchMock, 1).searchParams.get('display')).toBe('100')
    expect(items).toHaveLength(101)
    expect(isComplete).toBe(true)
  })

  it('전체 건수만큼 받지 못하고 끝나면 isComplete가 false다', async () => {
    const {service} = setup([page([item('건축법', '101')], 150), page([], 150)])
    const {isComplete} = await service.searchAll('건축법')
    expect(isComplete).toBe(false)
  })

  it('인증키 환경변수가 없으면 호출하지 않고 설정 오류를 던진다', async () => {
    const {service, fetchMock} = setup([], {hasKey: false})

    await expect(service.searchAll('건축법')).rejects.toThrow(LawConfigError)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('LawApiClient.getContent', () => {
  it('원본 응답에서 인증키를 빼고 나머지는 그대로 준다', async () => {
    const {service} = setup([
      {
        법령: {
          기본정보: {법령명_한글: '건축법'},
          개정문: {개정문내용: [['첫 줄', '둘째 줄 ']]},
          별표: {
            별표단위: {
              별표서식파일링크: '/DRF/a.do?OC=KEY&amp;flSeq=1',
              별표내용: 'KEY',
            },
          },
        },
      },
    ])
    const content = await service.getContent('100', '20261217')
    expect(content.rawResponse.개정문).toEqual({
      개정문내용: [['첫 줄', '둘째 줄 ']],
    })
    expect(content.rawResponse.별표).toEqual({
      별표단위: {별표서식파일링크: '/DRF/a.do?flSeq=1', 별표내용: ''},
    })
  })
})

describe('LawApiClient.getDetail', () => {
  it('본문 조회 URL로 호출해 응답을 돌려준다', async () => {
    const {service, fetchMock} = setup([{법령: {법령ID: '009294'}}])

    const detail = await service.getDetail({
      lawSerialNo: '100',
      effectiveDate: '20261217',
      articleNumber: '000200',
    })

    expect(detail).toEqual({법령: {법령ID: '009294'}})
    const url = requestedUrl(fetchMock, 0)
    expect(url.pathname).toBe('/DRF/lawService.do')
    expect(url.searchParams.get('MST')).toBe('100')
    expect(url.searchParams.get('efYd')).toBe('20261217')
    expect(url.searchParams.get('JO')).toBe('000200')
  })

  it('인증키 환경변수가 없으면 호출하지 않고 설정 오류를 던진다', async () => {
    const {service, fetchMock} = setup([], {hasKey: false})

    await expect(
      service.getDetail({lawSerialNo: '100', effectiveDate: '20261217'}),
    ).rejects.toThrow(LawConfigError)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
