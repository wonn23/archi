import type {ConfigService} from '@nestjs/config'
import {type EntityManager, In, Not, type Repository} from 'typeorm'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {LawConfigError, LawResultError} from '@/common/errors/law.error'
import type {Ordinance} from '@/ordinance/entities/ordinance.entity'
import type {OrdinanceSearchItem} from '@/ordinance/utils/ordinance'
import {OrdinanceService} from './ordinance.service'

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
  const upsert = vi.fn(async () => undefined)
  const update = vi.fn(async () => undefined)
  const transaction = vi.fn((run: (manager: EntityManager) => Promise<void>) =>
    run({
      getRepository: () => ({update, upsert}),
    } as unknown as EntityManager),
  )
  const repository = {
    manager: {transaction},
  } as unknown as Repository<Ordinance>
  return {
    service: new OrdinanceService(config, repository),
    fetchMock,
    update,
    upsert,
    transaction,
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('OrdinanceService.syncOrdinances', () => {
  it('대상마다 최신공포본을 일련번호 기준으로 upsert하고 저장 건수를 돌려준다', async () => {
    const {service, fetchMock, upsert} = setup([page([item('1'), item('2')])])

    const results = await service.syncOrdinances([
      {keyword: '도시계획', orgCode: '6110000'},
    ])

    expect(results).toEqual([
      {keyword: '도시계획', orgCode: '6110000', savedCount: 2},
    ])
    const {searchParams} = new URL(fetchMock.mock.calls[0][0])
    expect(searchParams.get('nw')).toBe('1')
    expect(searchParams.get('org')).toBe('6110000')
    expect(upsert).toHaveBeenCalledTimes(1)
    const [entities, conflictPaths] = upsert.mock.calls[0] as unknown as [
      Partial<Ordinance>[],
      string[],
    ]
    expect(entities.map((e) => e.ordinanceSerialNo)).toEqual(['1', '2'])
    expect(entities.map((e) => e.isLatestPromulgated)).toEqual([true, true])
    expect(conflictPaths).toEqual(['ordinanceSerialNo'])
  })

  it('결과가 여러 페이지면 모두 받는다', async () => {
    const {service, fetchMock, upsert} = setup([
      page([item('1')], 101),
      page([item('2')], 101),
    ])

    const [result] = await service.syncOrdinances([{keyword: '건축'}])

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(result.savedCount).toBe(2)
    expect(upsert).toHaveBeenCalledTimes(1)
  })

  it('새 최신공포본을 넣기 전에 같은 조례의 이전 최신본을 같은 트랜잭션에서 내린다', async () => {
    const {service, update, upsert, transaction} = setup([
      page([item('2', '1001')]),
    ])

    await service.syncOrdinances([{keyword: '도시계획'}])

    expect(transaction).toHaveBeenCalledTimes(1)
    expect(update).toHaveBeenCalledWith(
      {
        ordinanceId: In(['1001']),
        ordinanceSerialNo: Not(In(['2'])),
        isLatestPromulgated: true,
      },
      {isLatestPromulgated: false},
    )
    expect(update.mock.invocationCallOrder[0]).toBeLessThan(
      upsert.mock.invocationCallOrder[0]!,
    )
  })

  it('목록 조회가 실패하면 최신본 표시를 바꾸지 않는다', async () => {
    const {service, transaction} = setup([{result: '실패', msg: '인증 실패'}])

    await expect(
      service.syncOrdinances([{keyword: '도시계획'}]),
    ).rejects.toThrow(LawResultError)
    expect(transaction).not.toHaveBeenCalled()
  })

  it('결과가 없으면 저장하지 않고 최신본 표시도 바꾸지 않는다', async () => {
    const {service, transaction} = setup([page([], 0)])

    await expect(service.syncOrdinances([{keyword: '없음'}])).resolves.toEqual([
      {keyword: '없음', savedCount: 0},
    ])
    expect(transaction).not.toHaveBeenCalled()
  })

  it('인증키가 없으면 호출하지 않고 설정 오류를 던진다', async () => {
    const {service, fetchMock} = setup([], {hasKey: false})

    await expect(service.syncOrdinances([{keyword: '도시'}])).rejects.toThrow(
      LawConfigError,
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
