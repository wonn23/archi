import type {ConfigService} from '@nestjs/config'
import type {Repository} from 'typeorm'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {LawConfigError} from '@/common/errors/law.error'
import type {Law} from '@/law/entities/laws.entity'
import type {LawSearchItem} from '@/law/utils/law'
import {LawService} from './law.service'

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
const setup = (
  bodies: unknown[],
  {hasKey = true, saved = [] as Partial<Law>[]} = {},
) => {
  const fetchMock = vi.fn(
    async () => new Response(JSON.stringify(bodies.shift())),
  )
  vi.stubGlobal('fetch', fetchMock)
  const config = {
    get: vi.fn(() => (hasKey ? 'KEY' : undefined)),
  } as unknown as ConfigService
  const upsert = vi.fn(async () => undefined)
  const find = vi.fn(async () => saved)
  const update = vi.fn(async () => undefined)
  const repository = {upsert, find, update} as unknown as Repository<Law>
  return {
    service: new LawService(config, repository),
    fetchMock,
    upsert,
    update,
  }
}

const requestedUrl = (fetchMock: ReturnType<typeof vi.fn>, call: number) =>
  new URL(fetchMock.mock.calls[call][0] as string)

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('LawService.syncAbolition', () => {
  const abolished = {
    ...item('건축법', '102', '20261217'),
    제개정구분명: '타법폐지',
    현행연혁코드: '연혁' as const,
  }

  it('연혁의 마지막 버전이 폐지면 저장하고 앞 버전을 연혁으로 바꾼다', async () => {
    const {service, fetchMock, upsert, update} = setup(
      [page([item('건축법', '100', '20260101'), abolished])],
      {saved: [{id: '1', lawSerialNo: '100', effectiveDate: '2026-01-01'}]},
    )
    await expect(service.syncAbolition('건축법')).resolves.toBe(true)
    expect(requestedUrl(fetchMock, 0).searchParams.get('nw')).toBe('1')
    const [[entities]] = upsert.mock.calls as unknown as [[Partial<Law>[]]]
    expect(entities.map(({lawSerialNo}) => lawSerialNo)).toEqual(['102'])
    expect(update).toHaveBeenCalledTimes(1)
  })

  it('마지막 버전이 폐지가 아니면 저장하지 않는다', async () => {
    const {service, upsert} = setup([
      page([item('건축법', '103', '20270101'), abolished]),
    ])
    await expect(service.syncAbolition('건축법')).resolves.toBe(false)
    expect(upsert).not.toHaveBeenCalled()
  })
})

describe('LawService.syncLaws', () => {
  it('법령명이 정확히 일치하는 항목만 법령일련번호·시행일자 기준으로 upsert한다', async () => {
    const {service, fetchMock, upsert} = setup([
      page([
        item('건축법', '100'),
        item('건축법', '101', '20270101'),
        item('건축법 시행령', '200'),
      ]),
    ])

    const results = await service.syncLaws(['건축법'])

    expect(results).toEqual([{lawName: '건축법', savedCount: 2}])
    expect(requestedUrl(fetchMock, 0).searchParams.get('nw')).toBe('2,3')
    expect(upsert).toHaveBeenCalledTimes(1)
    const [entities, conflictPaths] = upsert.mock.calls[0] as unknown as [
      Partial<Law>[],
      string[],
    ]
    expect(conflictPaths).toEqual(['lawSerialNo', 'effectiveDate'])
    expect(entities.map((e) => [e.lawSerialNo, e.effectiveDate])).toEqual([
      ['100', '2026-12-17'],
      ['101', '2027-01-01'],
    ])
  })

  it('목록에 없는 옛 버전은 연혁으로 바꾼다', async () => {
    const {service, update} = setup([page([item('건축법', '101')])], {
      saved: [
        {id: '1', lawSerialNo: '100', effectiveDate: '2026-01-01'},
        {id: '2', lawSerialNo: '101', effectiveDate: '2026-12-17'},
      ],
    })

    await service.syncLaws(['건축법'])

    const [where, values] = update.mock.calls[0] as unknown as [
      {id: {value: string[]}},
      Partial<Law>,
    ]
    expect(where.id.value).toEqual(['1'])
    expect(values).toEqual({status: '연혁'})
  })

  it('목록이 비었거나 전체 건수만큼 받지 못했으면 연혁으로 바꾸지 않는다', async () => {
    const saved = [{id: '1', lawSerialNo: '100', effectiveDate: '2026-01-01'}]
    const empty = setup([page([])], {saved})
    await empty.service.syncLaws(['건축법'])
    expect(empty.update).not.toHaveBeenCalled()

    const partial = setup([page([item('건축법', '101')], 150), page([], 150)], {
      saved,
    })
    await partial.service.syncLaws(['건축법'])
    expect(partial.upsert).toHaveBeenCalledTimes(1)
    expect(partial.update).not.toHaveBeenCalled()
  })

  it('저장하는 상세링크에 인증키(OC)가 남지 않는다', async () => {
    const {service, upsert} = setup([page([item('건축법', '100')])])

    await service.syncLaws(['건축법'])

    const [entities] = upsert.mock.calls[0] as unknown as [Partial<Law>[]]
    expect(entities[0].detailPath).not.toContain('OC=')
    expect(entities[0].detailPath).not.toContain('KEY')
  })

  it('전체 건수가 한 페이지(100건)를 넘으면 다음 페이지까지 받는다', async () => {
    const first = Array.from({length: 100}, (_, i) =>
      item('건축법 시행령', String(1000 + i)),
    )
    const {service, fetchMock, upsert} = setup([
      page(first, 101),
      page([item('건축법', '100')], 101),
    ])

    const results = await service.syncLaws(['건축법'])

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(requestedUrl(fetchMock, 0).searchParams.get('page')).toBe('1')
    expect(requestedUrl(fetchMock, 1).searchParams.get('page')).toBe('2')
    expect(requestedUrl(fetchMock, 1).searchParams.get('display')).toBe('100')
    expect(results).toEqual([{lawName: '건축법', savedCount: 1}])
    expect(upsert).toHaveBeenCalledTimes(1)
  })

  it('일치하는 법령이 없으면 저장하지 않고 0건으로 알린다', async () => {
    const {service, upsert} = setup([page([])])

    const results = await service.syncLaws(['없는 법'])

    expect(results).toEqual([{lawName: '없는 법', savedCount: 0}])
    expect(upsert).not.toHaveBeenCalled()
  })

  it('여러 법령을 하나씩 차례로 조회한다', async () => {
    const {service, fetchMock} = setup([
      page([item('건축법', '100')]),
      page([item('건축법 시행령', '200')]),
    ])

    const results = await service.syncLaws(['건축법', '건축법 시행령'])

    expect(results.map((r) => r.savedCount)).toEqual([1, 1])
    expect(requestedUrl(fetchMock, 1).searchParams.get('query')).toBe(
      '건축법 시행령',
    )
  })

  it('인증키 환경변수가 없으면 호출하지 않고 설정 오류를 던진다', async () => {
    const {service, fetchMock} = setup([], {hasKey: false})

    await expect(service.syncLaws(['건축법'])).rejects.toThrow(LawConfigError)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('LawService.getDetail', () => {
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
