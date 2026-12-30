import {
  findOrdinanceAnnex,
  ordinancePageUrl,
} from '@/law-open-api/utils/annex-page'
import type {OrdinanceApiClient} from './ordinance-api.client'
import {parseOrdinance} from '@/law-open-api/utils/ordinance-document'
import {describe, expect, it, vi} from 'vitest'
import {AnnexPageService} from './annex-page.service'

const item = (별표키: string, 별표제목: string, rest = {}) => ({
  별표키,
  별표번호: '0009',
  별표구분: '서식',
  별표제목,
  ...rest,
})
const body = (...별표단위: ReturnType<typeof item>[]) => ({별표: {별표단위}})
const keyOf = (annex: string, ...items: ReturnType<typeof item>[]) =>
  findOrdinanceAnnex(body(...items), annex)?.별표키

describe('findOrdinanceAnnex', () => {
  it.each([
    ['[별표 3] 대지안의 공지'],
    ['별표_3_대지안의 공지 기준'],
    ['대지안의 공지(별표 3)'],
    ['[별표 1-7]'],
    ['별표1 ~ 별표4'],
    ['별표 및 별지서식'],
  ])('제목이 %s인 별표를 찾는다', (title) => {
    expect(
      keyOf('별표 3', item('1', '[별지 제3호서식]'), item('2', title)),
    ).toBe('2')
  })

  it('번호가 다른 별표를 대신 주지 않는다', () => {
    expect(keyOf('별표 3', item('1', '[별표 4] 수수료'))).toBeUndefined()
    expect(keyOf('별표 1', item('1', '[별표 1의2] 수수료'))).toBeUndefined()
  })

  it('별표 1-2는 번호가 그대로 맞는 것을 찾고, 별표 2 대신 주지 않는다', () => {
    const items = [
      item('1', '[별표 1] 요금표'),
      item('2', '[별표 1-2] 통일동산 요금표'),
      item('3', '[별표 2] 표지판'),
    ]
    expect(keyOf('별표 1-2', ...items)).toBe('2')
    // 조문에는 "별표 1의 2"로 적혀 있다
    expect(keyOf('별표 1의2', ...items)).toBe('2')
    expect(keyOf('별표 2', ...items)).toBe('3')
  })

  it('제목에 번호가 없으면 별표번호로 찾는다', () => {
    const rest = {별표구분: '별표', 별표번호: '0003'}
    expect(keyOf('별표 3', item('1', '대지안의 공지', rest))).toBe('1')
  })

  it('본문 XML의 속성으로 오는 별표키를 읽는다', () => {
    const parsed = parseOrdinance(
      '<LawService><별표><별표단위 별표키="21365113"><별표번호>0004</별표번호><별표제목>[별표 4] 대지 안의 공지기준</별표제목></별표단위></별표></LawService>',
    )
    expect(findOrdinanceAnnex(parsed, '별표 4')?.별표키).toBe('21365113')
  })
})

describe('AnnexPageService', () => {
  const setup = (
    getContent = vi.fn().mockResolvedValue({body: body(item('7', '[별표 3]'))}),
  ) => ({
    getContent,
    service: new AnnexPageService({
      getContent,
    } as unknown as OrdinanceApiClient),
  })
  const request = {title: '고성군 건축 조례', annex: '별표 3'}
  const VIEWER =
    'https://www.law.go.kr/LSW/ordinBylInfoPLinkR.do?bylSeq=7&ordinSeq=9&viewerPopYn=Y'

  it('일련번호의 시행본에서 별표 본문 화면을 찾는다', async () => {
    const {service} = setup()
    expect(await service.findUrl({...request, serialNo: '9'})).toBe(VIEWER)
  })

  it('일련번호가 없으면 조례 본문 화면으로 보낸다', async () => {
    const {service, getContent} = setup()
    expect(await service.findUrl(request)).toBe(ordinancePageUrl(request.title))
    expect(getContent).not.toHaveBeenCalled()
  })

  it('별표가 없거나 법제처가 응답하지 않으면 조례 본문 화면으로 보낸다', async () => {
    const page = 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=9'
    const missing = setup(vi.fn().mockResolvedValue({body: {}}))
    const failed = setup(vi.fn().mockRejectedValue(new Error('x')))
    for (const {service} of [missing, failed])
      expect(await service.findUrl({...request, serialNo: '9'})).toBe(page)
  })
})
