import {describe, expect, it} from 'vitest'
import {REGULATION_LIMIT_RULE_SEEDS} from './regulation-limit-rules'

const RULES = REGULATION_LIMIT_RULE_SEEDS.filter(
  ({provisos}) => provisos.length > 0,
)

const percentsIn = (text: string): string[] =>
  [...text.matchAll(/([\d,]+)\s*(?:퍼센트|%)/g)].map(([, value]) =>
    value!.replaceAll(',', ''),
  )

describe('단서 안내 시드', () => {
  it('규칙 64건에 있고, 시드에 적은 단서는 모두 규칙에 붙는다', () => {
    expect(RULES).toHaveLength(64)
    expect(RULES.flatMap(({provisos}) => provisos)).toHaveLength(65)
  })

  it('적용에서 빼는 단서는 계룡시 자연환경보전지역 건폐율뿐이고 한도 20%와 조건 없음은 그대로다', () => {
    const excluded = RULES.filter(({provisos}) =>
      provisos.some(({kind}) => kind === '적용제외'),
    )
    expect(excluded).toHaveLength(1)
    expect(excluded[0]).toMatchObject({
      jurisdiction: '충청남도 계룡시',
      zoningDistrict: '자연환경보전지역',
      metric: '건폐율',
      maxPercent: '20',
      conditionFlag: null,
      provisos: [{condition: '자연공원·공원보호구역', maxPercent: null}],
    })
  })

  it('단서 원문은 규칙의 원문 발췌에 그대로 있다', () => {
    for (const {sourceText, provisos} of RULES) {
      for (const proviso of provisos) {
        expect(sourceText).toContain(proviso.sourceText)
      }
    }
  })

  it('수치는 단서 원문에 있고 기본 한도보다 높다. 같거나 낮으면 안내하지 않는다', () => {
    for (const {maxPercent: base, provisos} of RULES) {
      for (const {maxPercent, sourceText} of provisos) {
        if (maxPercent === null) {
          expect(percentsIn(sourceText)).toEqual([])
          continue
        }
        expect(percentsIn(sourceText)).toContain(maxPercent)
        expect(Number(maxPercent)).toBeGreaterThan(Number(base))
      }
    }
  })
})
