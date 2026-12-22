import {describe, expect, it} from 'vitest'
import {calculationText, roundSpaces} from './parkingFormat'

describe('roundSpaces', () => {
  it.each([
    ['6.6666666666666666667', '6.67'],
    ['10', '10'],
    ['1234.567', '1,234.57'],
    // 둘째 자리로는 2.5·1이 되어 2대·0대와 어긋나 보인다.
    ['2.4975', '2.498'],
    ['0.9999', '0.9999'],
  ])('%s은 %s로 적는다', (raw, text) => {
    expect(roundSpaces(raw)).toBe(text)
  })
})

describe('calculationText', () => {
  it('실제값은 반올림하고 면적에는 쉼표를 붙이며 끝수 안내는 뺀다', () => {
    expect(
      calculationText(
        '1000㎡ ÷ 134㎡ = 7.4626865671641791045 → 7대 (소수점 이하 0.5 이상은 1대, 미만은 버림)',
        '7.4626865671641791045',
      ),
    ).toBe('1,000㎡ ÷ 134㎡ = 7.46대 → 7대')
    expect(
      calculationText(
        '60.25㎡ ÷ 134㎡ = 0.45 → 0대 (총 1대 미만은 0대)',
        '0.45',
      ),
    ).toBe('60.25㎡ ÷ 134㎡ = 0.45대 → 0대')
  })

  it('계산값이 없는 문장은 그대로 둔다', () => {
    const text = '부설주차장을 설치하지 않을 수 있는 시설물: 0대'
    expect(calculationText(text, '0')).toBe(text)
    expect(calculationText(text, null)).toBe(text)
  })
})
