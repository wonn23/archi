import {it, expect} from 'vitest'
import {zoneRequest, zoneTotal, zoneValue} from './zonePlans'
const inputs = {
  준주거지역: {buildingArea: '0', floorAreaForFar: '0.1'},
  주거지역: {buildingArea: '700', floorAreaForFar: '0.2'},
}
it('숫자 0은 보존하고 지역 누락과 잘못된 입력을 합계에서 구분한다', () => {
  expect(zoneTotal(Object.keys(inputs), inputs, 'buildingArea')).toBe(700)
  expect(zoneTotal(['준주거지역', '미입력'], inputs, 'buildingArea')).toBeNull()
  for (const text of ['-1', ' ', '0.00001', '12e4', '1000000000'])
    expect(zoneValue(text)).toBeUndefined()
})
it('전체 연면적을 초과하면 산정용 연면적만 제외한다', () => {
  expect(zoneRequest(inputs, 0.3).exceeds).toBe(false)
  const result = zoneRequest(inputs, 0.2999)
  expect(result.exceeds).toBe(true)
  expect(result.json).not.toContain('floorAreaForFar')
  expect(result.json).toContain('"buildingArea":"0"')
})
