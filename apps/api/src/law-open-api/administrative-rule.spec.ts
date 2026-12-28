import type {ConfigService} from '@nestjs/config'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {AdministrativeRuleDetailDto} from '@/law-open-api/dto/administrative-rule-detail.dto'
import {AdministrativeRuleSearchRequestDto} from '@/law-open-api/dto/administrative-rule-search-request.dto'
import {toAdministrativeRuleSummary} from '@/law-open-api/utils/administrative-rule'
import {plainToInstance} from 'class-transformer'
import {validateSync} from 'class-validator'
import {LawNotFoundError, LawResultError} from '@/common/errors/law.error'
import {toLawFile} from '@/law-open-api/utils/law-file'
import {AdministrativeRuleApiClient} from './administrative-rule-api.client'

const setup = (...bodies: string[]) => {
  const fetchMock = vi.fn(async (_url: string) => new Response(bodies.shift()))
  vi.stubGlobal('fetch', fetchMock)
  const config = {get: () => 'KEY'} as unknown as ConfigService
  return {service: new AdministrativeRuleApiClient(config), fetchMock}
}

const page = (totalCnt: number, admrul?: unknown) =>
  JSON.stringify({
    AdmRulSearch: {resultCode: '00', totalCnt: String(totalCnt), admrul},
  })

const info = {행정규칙ID: '33959', 행정규칙명: '오피스텔 건축기준'}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('행정규칙 목록', () => {
  it('한 건이면 객체로 오는 목록을 배열로 맞추고, 0건이면 빈 배열을 준다', async () => {
    const {service} = setup(page(1, info), page(0))
    await expect(service.searchAll('오피스텔', '현행')).resolves.toEqual([info])
    await expect(service.searchAll('없음', '현행')).resolves.toEqual([])
  })

  it('검색어의 숫자가 강조돼 온 발령번호를 원래 순서대로 읽는다', async () => {
    const {service} = setup(
      '<?xml version="1.0" encoding="UTF-8"?><AdmRulSearch><totalCnt>1</totalCnt><resultCode>00</resultCode><admrul id="1"><발령번호>2024-<strong class="tbl_tx_type">10</strong>66</발령번호></admrul></AdmRulSearch>',
    )
    await expect(service.searchAll('기준 10', '현행')).resolves.toEqual([
      {발령번호: '2024-1066'},
    ])
  })

  it('전체버전이면 nw=2로 다음 페이지까지 받는다', async () => {
    const {service, fetchMock} = setup(
      page(101, Array(100).fill(info)),
      page(101, info),
    )
    await expect(service.searchAll('기준', '전체버전')).resolves.toHaveLength(
      101,
    )
    const url = new URL(fetchMock.mock.calls[1]![0])
    expect(url.searchParams.get('nw')).toBe('2')
    expect(url.searchParams.get('page')).toBe('2')
  })

  it('미신청 HTML은 법제처 오류로 던진다', async () => {
    const {service} = setup(...Array(4).fill('<h2>미신청된 목록</h2>'))
    await expect(service.searchAll('기준', '현행')).rejects.toThrow(
      LawResultError,
    )
  })
})

describe('행정규칙 목록 조건', () => {
  const errorFields = (query: Record<string, string>) =>
    validateSync(
      plainToInstance(AdministrativeRuleSearchRequestDto, query),
    ).map((error) => error.property)

  it('조건을 법제처 요청 변수로 바꾸고, 주지 않은 조건은 보내지 않는다', async () => {
    const {service, fetchMock} = setup(page(0))
    await service.search(
      plainToInstance(AdministrativeRuleSearchRequestDto, {
        searchScope: '본문',
        kind: '고시',
        issueNo: '2024-1066',
        issuedFrom: '20241201',
        issuedTo: '20241231',
      }),
    )
    const {searchParams} = new URL(fetchMock.mock.calls[0]![0])
    expect(Object.fromEntries(searchParams)).toEqual({
      OC: 'KEY',
      target: 'admrul',
      type: 'XML',
      search: '2',
      nw: '1',
      knd: '3',
      nb: '20241066',
      prmlYd: '20241201~20241231',
      sort: 'lasc',
      display: '20',
      page: '1',
    })
  })

  it('조건이 없어도 통과하고, 기간은 시작일·종료일이 함께 있어야 한다', () => {
    expect(errorFields({})).toEqual([])
    expect(errorFields({issuedFrom: '20250101'})).toEqual(['issuedTo'])
    expect(errorFields({kind: '조례', pageSize: '101'})).toEqual([
      'kind',
      'pageSize',
    ])
  })

  it('인증키가 든 상세링크를 빼고 검색 결과로 바꾼다', () => {
    const summary = toAdministrativeRuleSummary({
      행정규칙ID: '33959',
      행정규칙일련번호: '2100000252038',
      행정규칙명: '오피스텔 건축기준',
      행정규칙종류: '국토교통부고시',
      현행연혁구분: '현행',
      소관부처명: '국토교통부',
      발령번호: '2024-1066',
      발령일자: '20241230',
      시행일자: '20241230',
      제개정구분명: '일부개정',
      행정규칙상세링크: '/DRF/lawService.do?OC=KEY&ID=2100000252038',
    } as Parameters<typeof toAdministrativeRuleSummary>[0])
    expect(summary).toEqual({
      administrativeRuleSerialNo: '2100000252038',
      administrativeRuleId: '33959',
      name: '오피스텔 건축기준',
      status: '현행',
      kindName: '국토교통부고시',
      ministryName: '국토교통부',
      issueNo: '2024-1066',
      revisionType: '일부개정',
      issuedDate: '2024-12-30',
      effectiveDate: '2024-12-30',
      sourceUrl:
        'https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000252038',
    })
  })
})

describe('행정규칙 본문', () => {
  it('일련번호는 ID로, 행정규칙ID는 LID로 보내고 응답을 그대로 준다', async () => {
    const detail = {행정규칙기본정보: info, 조문내용: '제1조'}
    const body = JSON.stringify({AdmRulService: detail})
    const {service, fetchMock} = setup(body, body)
    await expect(
      service.getDetail({administrativeRuleSerialNo: '2100000252038'}),
    ).resolves.toEqual(detail)
    await service.getDetail({administrativeRuleId: '33959'})
    const [first, second] = fetchMock.mock.calls.map(
      ([url]) => new URL(url).searchParams,
    )
    expect(first!.get('ID')).toBe('2100000252038')
    expect(second!.get('LID')).toBe('33959')
    expect(second!.has('ID')).toBe(false)
  })

  it('일련번호와 행정규칙ID가 둘 다 없으면 오류다', () => {
    const errors = (query: object) =>
      validateSync(plainToInstance(AdministrativeRuleDetailDto, query)).length
    expect(errors({})).toBe(2)
    expect(errors({administrativeRuleId: '33959'})).toBe(0)
    expect(errors({administrativeRuleSerialNo: '2100000252038'})).toBe(0)
  })

  it('나란한 배열로 오는 부칙과 한 건뿐인 값들을 맞춘다', async () => {
    const {service} = setup(
      JSON.stringify({
        AdmRulService: {
          행정규칙기본정보: info,
          조문내용: '제1장 일반사항',
          부칙: {
            부칙공포일자: ['20100609', '20120822'],
            부칙공포번호: ['351', '552'],
            부칙내용: ['부칙 하나', '부칙 둘'],
          },
          별표: {별표단위: {별표번호: '0001'}},
          첨부파일: {
            첨부파일링크: 'http://law.go.kr/flDownload.do?flSeq=1',
            첨부파일명: '기준.hwp',
          },
        },
      }),
    )
    const {body} = await service.getContent('2100000252038')
    expect(body).toEqual({
      기본정보: info,
      조문내용: ['제1장 일반사항'],
      부칙: [
        {공포일자: '20100609', 공포번호: '351', 내용: '부칙 하나'},
        {공포일자: '20120822', 공포번호: '552', 내용: '부칙 둘'},
      ],
      별표: [{별표번호: '0001'}],
      첨부파일: [
        {name: '기준.hwp', url: 'https://www.law.go.kr/flDownload.do?flSeq=1'},
      ],
    })
  })

  it('없는 번호면 찾지 못했다고 던진다', async () => {
    const {service} = setup('{"Law":"일치하는 행정규칙이 없습니다."}')
    await expect(service.getContent('9')).rejects.toThrow(LawNotFoundError)
  })
})

describe('법제처 파일 확인', () => {
  it('이름이 .gif여도 앞머리가 BMP면 BMP로 본다', () => {
    const bytes = Buffer.from('BM..')
    expect(toLawFile(bytes, 'attachment; filename="a.gif"').format).toBe('BMP')
  })

  it('앞머리로 알 수 없으면 이름의 확장자를 쓴다', () => {
    const bytes = Buffer.from('d0cf11e0', 'hex')
    expect(toLawFile(bytes, 'attachment; filename="a%5D.hwp"').format).toBe(
      'HWP',
    )
  })

  it('조례 그림처럼 이름이 비어도 앞머리로 알 수 있으면 받는다', () => {
    const bytes = Buffer.from('ffd8ffe0', 'hex')
    expect(toLawFile(bytes, 'attachment; filename=""').format).toBe('JPG')
  })

  it('파일이 없다는 HTML이면 실패시킨다', () => {
    const bytes = Buffer.from("<script>alert(' 파일이 없습니다. ')</script>")
    expect(() => toLawFile(bytes, '')).toThrow('파일을 받지 못했습니다')
  })
})
