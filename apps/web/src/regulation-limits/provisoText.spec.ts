import {expect, it} from 'vitest'
import {provisoText} from './provisoText'

it('조건과 그때의 상한을 적고 해당 여부는 직접 확인하게 한다', () => {
  expect(
    provisoText({
      kind: '한도변경',
      condition: '시장정비사업구역',
      maxPercent: '70',
      sourceText: '시장정비사업구역에서는 70퍼센트 이하',
    }),
  ).toBe('시장정비사업구역이면 70%까지. 해당 여부는 직접 확인')
})

it('수치가 없는 단서는 원문을 그대로 적는다', () => {
  expect(
    provisoText({
      kind: '한도변경',
      condition: '지구단위계획구역',
      maxPercent: null,
      sourceText: '지구단위계획으로 별도로 정할 수 있다',
    }),
  ).toBe('지구단위계획으로 별도로 정할 수 있다. 해당 여부는 직접 확인')
})

it('적용에서 빼는 단서는 완화가 아니라 한도가 적용되지 않는다고 적는다', () => {
  expect(
    provisoText({
      kind: '적용제외',
      condition: '자연공원·공원보호구역',
      maxPercent: null,
      sourceText: '자연공원법에 의한 자연공원 및 공원보호구역 제외',
    }),
  ).toBe(
    '자연공원·공원보호구역이면 이 한도가 적용되지 않음. 해당 여부는 직접 확인',
  )
})
