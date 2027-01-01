import type {AnnexParserService} from '@/law/annex-parser.service'
import type {LawChunkService} from '@/law/law-chunk.service'
import {Logger} from '@nestjs/common'
import {range} from 'lodash'
import type {FindOperator} from 'typeorm'
import {beforeEach, describe, expect, it, vi} from 'vitest'
import {EmbedLawsService} from './embed-laws.service'
import type {LawProvision, LawQueryService} from './law-query.service'

const toProvision = (values: Partial<LawProvision>): LawProvision => ({
  textId: '1',
  path: '제1조',
  title: '',
  body: '글',
  items: [],
  files: [],
  ...values,
})

const toLaws = (count: number) =>
  range(count).map((index) => ({id: String(index), name: `법 ${index}`}))

const toService = (
  lawQueryService: object,
  save: LawChunkService['save'] = vi.fn(),
) =>
  new EmbedLawsService(
    lawQueryService as LawQueryService,
    {parseAnnexes: async () => []} as unknown as AnnexParserService,
    {save} as unknown as LawChunkService,
  )

/** isFailing이 참인 법은 조회하다가 실패한다 */
const toEmbedder = (isFailing: (id: string) => boolean) => {
  const save = vi.fn(async () => ({
    totalCount: 1,
    embeddedCount: 1,
    removedCount: 0,
    rewordedCount: 0,
  }))
  const service = toService(
    {
      findCurrentLaws: async ({id}: {id: string}) => {
        if (isFailing(id)) throw new Error('실패')
        return [{law: {id, name: `법 ${id}`}, version: {id}, sourceUrl: 'url'}]
      },
      findProvisions: async () => [],
    },
    save,
  )
  return {service, save}
}

describe('EmbedLawsService', () => {
  beforeEach(() => {
    vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined)
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined)
  })

  it('시행 중인 법의 조문과 별표를 돌려주고 전체 자리는 뺀다', async () => {
    const service = toService({
      findCurrentLaws: async () => [
        {law: {name: '건축법'}, version: {id: '70'}, sourceUrl: 'url'},
      ],
      findProvisions: async () =>
        ['전체', '제1조', '별표 1'].map((path) => toProvision({path})),
    })

    const target = await service.findEmbedTargets({name: '건축법'})

    expect(target?.provisions.map(({path}) => path)).toEqual([
      '제1조',
      '별표 1',
    ])
  })

  it('정한 법령을 적은 순서로 주고 행정규칙과 자치법규를 모두 뒤에 붙인다', async () => {
    const laws = [
      {id: '1', kind: '법령', name: '건축법', officialId: '001823'},
      {id: '2', kind: '법령', name: '주차장법', officialId: '001814'},
      {
        id: '10',
        kind: '자치법규',
        name: '김천시 건축 조례',
        officialId: '2041406',
      },
      {
        id: '9',
        kind: '자치법규',
        name: '구미시 건축 조례',
        officialId: '2038528',
      },
      {id: '8', kind: '행정규칙', name: '조경기준', officialId: '2000111'},
    ]
    const service = toService({
      findCurrentLaws: async ({
        kind,
      }: {
        kind: string | FindOperator<string>
      }) => {
        const kinds = typeof kind === 'string' ? [kind] : kind.value
        return laws
          .filter((law) => kinds.includes(law.kind))
          .map((law) => ({law}))
      },
    })

    const {laws: found, missing} = await service.findScope([
      '001814',
      '001823',
      '999999',
    ])

    expect(found.map(({name}) => name)).toEqual([
      '주차장법',
      '건축법',
      '조경기준',
      '구미시 건축 조례',
      '김천시 건축 조례',
    ])
    expect(missing).toEqual(['999999'])
  })

  it('찾지 못한 이름을 따로 알려 준다', async () => {
    const service = toService({
      findCurrentLaws: async () => [{law: {id: '1', name: '건축법'}}],
    })

    const {laws, missing} = await service.findByNames(['없는 법', '건축법'])

    expect(laws).toEqual([{id: '1', name: '건축법'}])
    expect(missing).toEqual(['없는 법'])
  })

  it('하나가 실패해도 나머지 법을 저장하고 실패한 법을 알려 준다', async () => {
    const {service, save} = toEmbedder((id) => id === '1')

    const {failures, isStopped} = await service.embedAll(toLaws(3))

    expect(save).toHaveBeenCalledTimes(2)
    expect(failures.map(({name}) => name)).toEqual(['법 1'])
    expect(isStopped).toBe(false)
  })

  it('임베딩이 빠진 법에서 조각이 없는 글만 읽고 저장한다', async () => {
    const annex = {title: '[별표]', body: '', files: [{format: 'PDF'}]}
    const provisions = [
      toProvision({textId: '1', path: '제1조'}),
      toProvision({textId: '2', path: '제2조', body: '바뀐 글'}),
      toProvision({textId: '3', path: '별표 1', ...annex} as object),
      toProvision({textId: '4', path: '별표 2', ...annex} as object),
    ]
    const parseAnnexes = vi.fn(async () => [])
    const save = vi.fn(async (_drafts: {textId: string}[]) => ({
      totalCount: 1,
      embeddedCount: 1,
      removedCount: 0,
      rewordedCount: 0,
    }))
    const service = new EmbedLawsService(
      {
        findCurrentLaws: async ({id}: {id: string}) => [
          {law: {id, name: `법 ${id}`}, version: {id}, sourceUrl: 'url'},
        ],
        findProvisions: async () => provisions,
      } as unknown as LawQueryService,
      {parseAnnexes} as unknown as AnnexParserService,
      {
        save,
        findUnembeddedLaws: async () => toLaws(2),
        findEmbeddedTextIds: async () => ['1', '3'],
      } as unknown as LawChunkService,
    )

    await service.embedMissing(['법 1'])

    expect(parseAnnexes).toHaveBeenCalledOnce()
    expect(parseAnnexes).toHaveBeenCalledWith(
      expect.objectContaining({provisions: [provisions[1], provisions[3]]}),
    )
    expect(save).toHaveBeenCalledOnce()
    expect(save.mock.calls[0]![0].map(({textId}) => textId)).toEqual(['2'])
  })

  it('다섯 번 연달아 실패하면 남은 법을 두고 멈춘다', async () => {
    const {service, save} = toEmbedder((id) => Number(id) > 0)

    const {failures, isStopped} = await service.embedAll(toLaws(10))

    expect(save).toHaveBeenCalledTimes(1)
    expect(failures).toHaveLength(5)
    expect(isStopped).toBe(true)
  })

  it('실패가 이어지지 않으면 다섯 번을 넘겨도 끝까지 한다', async () => {
    const {service} = toEmbedder((id) => Number(id) % 2 === 0)

    const {failures, isStopped} = await service.embedAll(toLaws(12))

    expect(failures).toHaveLength(6)
    expect(isStopped).toBe(false)
  })
})
