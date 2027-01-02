import type {OrdinanceApiClient} from '@/law-open-api/ordinance-api.client'
import type {Law} from '@/law/entities/law.entity'
import type {VworldService} from '@/vworld/vworld.service'
import {describe, expect, it, vi} from 'vitest'
import type {LawHistory, LawStoreService} from './law-store.service'
import {OrdinanceCollectorService} from './ordinance-collector.service'

const LAW = {
  id: '5',
  kind: '자치법규',
  officialId: '100',
  name: '가시 건축 조례',
  regionCode: '47150',
} as Law

const item = (serialNo: string, date: string, overrides: object = {}) => ({
  자치법규ID: '100',
  자치법규일련번호: serialNo,
  자치법규명: LAW.name,
  자치법규종류: '조례',
  지자체기관명: '경상북도 가시',
  공포번호: serialNo,
  공포일자: date,
  시행일자: date,
  제개정구분명: '일부개정',
  자치법규상세링크: '/DRF/lawService.do?MST=1',
  ...overrides,
})

/** lists: `${이름}|${범위}`마다 법제처 목록 */
const setUp = (lists: Record<string, object[]>, isUpToDate = false) => {
  const searchAll = vi.fn(
    async ({keyword}: {keyword: string}, scope: string) =>
      lists[`${keyword}|${scope}`] ?? [],
  )
  const getLatestBody = vi.fn(async () => ({
    자치법규기본정보: {자치법규명: '나시 건축 조례'},
  }))
  const save = vi.fn(async (law: LawHistory) => ({
    lawId: '5',
    versionCount: law.versions.length,
    savedDates: [],
  }))
  const store = {
    track: (_law: object, collect: () => Promise<object>) => collect(),
    isUpToDate: async () => isUpToDate,
    save,
  }
  const service = new OrdinanceCollectorService(
    {searchAll, getLatestBody} as unknown as OrdinanceApiClient,
    {} as VworldService,
    store as unknown as LawStoreService,
  )
  return {service, searchAll, getLatestBody, save}
}

describe('OrdinanceCollectorService.update', () => {
  it('최신공포본까지 확인을 마쳤으면 목록 한 번으로 끝낸다', async () => {
    const lists = {'가시 건축 조례|최신공포본': [item('1', '20260101')]}
    const {service, searchAll, save} = setUp(lists, true)
    const result = await service.update(LAW)
    expect(result.savedDates).toEqual([])
    expect(searchAll).toHaveBeenCalledOnce()
    expect(save).not.toHaveBeenCalled()
  })

  it('지난 확인이 실패했으면 최신공포본이 그대로여도 전체 연혁을 다시 본다', async () => {
    const saved = [item('1', '20260101')]
    const {service, save} = setUp({
      '가시 건축 조례|최신공포본': saved,
      '가시 건축 조례|전체버전': saved,
    })
    save.mockRejectedValueOnce(new Error('목록에서 빠졌습니다'))
    await expect(service.update(LAW)).rejects.toThrow('목록에서 빠졌습니다')
  })

  it('새 버전이 나오면 번호가 같은 것만 저장하고 지역코드는 그대로 둔다', async () => {
    const other = item('9', '20260601', {자치법규ID: '999'})
    const {service, save} = setUp({
      '가시 건축 조례|최신공포본': [item('2', '20260501'), other],
      '가시 건축 조례|전체버전': [
        item('1', '20250101'),
        item('2', '20260501'),
        other,
      ],
    })
    await service.update(LAW)
    const [saved] = save.mock.calls[0]!
    expect(saved).toMatchObject({officialId: '100', regionCode: '47150'})
    expect(saved.versions.map(({serialNo}) => serialNo)).toEqual(['2'])
  })

  it('목록에서 빠지고 마지막이 폐지면 폐지 버전을 저장한다', async () => {
    const {service, save, getLatestBody} = setUp({
      '가시 건축 조례|전체버전': [
        item('1', '20250101'),
        item('2', '20261224', {제개정구분명: '폐지'}),
      ],
    })
    await service.update(LAW)
    const [saved] = save.mock.calls[0]!
    expect(saved.versions).toMatchObject([
      {serialNo: '2', revisionType: '폐지'},
    ])
    expect(getLatestBody).not.toHaveBeenCalled()
  })

  it('이름이 바뀌었으면 번호로 새 이름을 찾아 옛 연혁과 함께 저장한다', async () => {
    const renamed = item('2', '20260501', {자치법규명: '나시 건축 조례'})
    const {service, save} = setUp({
      '가시 건축 조례|전체버전': [item('1', '20250101')],
      '나시 건축 조례|최신공포본': [renamed],
      '나시 건축 조례|전체버전': [renamed],
    })
    await service.update(LAW)
    const [saved] = save.mock.calls[0]!
    expect(saved.name).toBe('나시 건축 조례')
    expect(saved.history).toHaveLength(2)
    expect(saved.versions.map(({serialNo}) => serialNo)).toEqual(['2'])
  })
})
