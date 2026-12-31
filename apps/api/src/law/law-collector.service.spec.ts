import type {LawApiClient} from '@/law-open-api/law-api.client'
import type {DataSource} from 'typeorm'
import {afterEach, describe, expect, it, vi} from 'vitest'
import type {AnnexParserService} from './annex-parser.service'
import {LawCollectorService} from './law-collector.service'
import type {LawFileStoreService} from './law-file-store.service'
import {LawStoreService} from './law-store.service'

describe('LawCollectorService', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it.each([
    ['새약칭법', '새약칭법'],
    ['', null],
  ])('시행 중인 버전의 약칭을 저장한다: "%s"', async (약칭, expected) => {
    vi.useFakeTimers({now: new Date('2026-12-31T03:00:00Z')})
    const toItem = (
      현행연혁코드: string,
      시행일자: string,
      법령약칭명: string,
    ) => ({
      현행연혁코드,
      시행일자,
      법령약칭명,
      공포일자: 시행일자,
      법령일련번호: 시행일자,
      법령ID: '1',
      법령명한글: '어떤 법',
      법령상세링크: '/DRF/lawService.do?MST=1',
    })
    const items = [
      toItem('시행예정', '20270601', '예정약칭법'),
      toItem('현행', '20260101', 약칭),
      toItem('연혁', '20200101', '옛약칭법'),
    ]
    const save = vi.fn()
    const service = new LawCollectorService(
      {
        searchAll: async () => ({items, isComplete: true}),
      } as unknown as LawApiClient,
      {
        save,
        track: (_: unknown, collect: () => unknown) => collect(),
      } as unknown as LawStoreService,
    )
    await service.collect('어떤 법')
    expect(save.mock.calls[0]![0]).toMatchObject({abbreviation: expected})
  })

  it('연혁 목록 조회가 실패하면 이미 저장한 법에 이유를 남기고 다시 던진다', async () => {
    const update = vi.fn()
    const searchAll = vi.fn().mockRejectedValue(new Error('연결 실패'))
    const store = new LawStoreService(
      {} as LawFileStoreService,
      {getRepository: () => ({update})} as unknown as DataSource,
      {} as AnnexParserService,
    )
    const service = new LawCollectorService(
      {searchAll} as unknown as LawApiClient,
      store,
    )
    await expect(service.collect('건축법')).rejects.toThrow('연결 실패')
    expect(update.mock.calls).toEqual([
      [{kind: '법령', name: '건축법'}, {lastError: '연결 실패'}],
    ])
  })
})
