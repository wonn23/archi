import type {EumLaw} from '@archi/types'
import {describe, expect, it, vi} from 'vitest'
import type {DataGoService} from '@/data-go/data-go.service'
import type {EumService} from '@/eum/eum.service'
import {LandUseLawsService} from './land-use-laws.service'
import {toLandUseLaws} from './utils/land-use-laws'

const eumLaw = (lawLevel: number, lawFullCode: string, lawContents: string): EumLaw => ({
  ucode: 'UQA122',
  uname: '제2종일반주거지역',
  lawContents,
  lawLevel,
  lawFullCode,
})

const NAME = eumLaw(0, '00000000009419000830000000000000', '국토의 계획 및 이용에 관한 법률 시행령 제83조')
const TITLE = eumLaw(1, '00000000009419000830000000000000', '제83조(건축제한의 예외 등)')
const CLAUSE_1 = eumLaw(2, '00000000009419000830001000000000', '① 첫째 항')
const CLAUSE_4 = eumLaw(2, '00000000009419000830004000000000', '④ 넷째 항')
const ITEM_4_2 = eumLaw(3, '00000000009419000830004002000000', '2. 둘째 호')

describe('toLandUseLaws', () => {
  it('표기 순서를 문자열로, 코드 이름을 lawFullCd로 바꾼다', () => {
    expect(toLandUseLaws([CLAUSE_1])).toEqual([
      {
        ucode: 'UQA122',
        uname: '제2종일반주거지역',
        lawContents: '① 첫째 항',
        lawLevel: '2',
        lawFullCd: '00000000009419000830001000000000',
      },
    ])
  })

  it('완전히 같은 항목이 여러 번 오면 하나로 줄인다', () => {
    const laws = toLandUseLaws([NAME, TITLE, CLAUSE_1, NAME, TITLE, CLAUSE_4])
    expect(laws.map((law) => law.lawContents)).toEqual(
      [NAME, TITLE, CLAUSE_1, CLAUSE_4].map((law) => law.lawContents),
    )
  })
})

describe('LandUseLawsService', () => {
  it('지역지구코드의 중복을 없애 조회하고, 나뉘어 온 조문을 조·항·호 순으로 합친다', async () => {
    const getLaws = vi.fn(async () => ({
      totalCount: 7,
      items: [NAME, TITLE, CLAUSE_4, ITEM_4_2, NAME, TITLE, CLAUSE_1],
    }))
    const getLandUseRegulations = vi.fn(async () => [])
    const service = new LandUseLawsService(
      {getLaws} as unknown as EumService,
      {getLandUseRegulations} as unknown as DataGoService,
    )

    const laws = await service.getLandUseLaws({areaCd: '41630', ucodeList: ['UQA122', 'UQA122']})

    expect(getLaws).toHaveBeenCalledWith({areaCd: '41630', ucodeList: ['UQA122']})
    expect(laws.map((law) => law.lawContents)).toEqual(
      [NAME, TITLE, CLAUSE_1, CLAUSE_4, ITEM_4_2].map((law) => law.lawContents),
    )
  })
})
