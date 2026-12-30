import {describe, expect, it} from 'vitest'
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

describe('EmbedLawsService', () => {
  it('시행 중인 법의 조문과 별표를 돌려주고 전체 자리는 뺀다', async () => {
    const service = new EmbedLawsService({
      findCurrentLaws: async () => [
        {law: {name: '건축법'}, version: {id: '70'}, sourceUrl: 'url'},
      ],
      findProvisions: async () =>
        ['전체', '제1조', '별표 1'].map((path) => toProvision({path})),
    } as unknown as LawQueryService)

    const target = await service.findEmbedTargets({name: '건축법'})

    expect(target?.provisions.map(({path}) => path)).toEqual([
      '제1조',
      '별표 1',
    ])
  })
})
