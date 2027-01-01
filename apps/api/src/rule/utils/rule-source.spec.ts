import {describe, expect, it} from 'vitest'
import {regionName} from './region-name'
import {jurisdictionOf, toSourceArticle} from './rule-source'

describe('jurisdictionOf', () => {
  it.each([
    ['', '경상북도 김천시 평화동', '전국'],
    ['11', '서울특별시 종로구 청운동', '서울특별시'],
    ['4111', '경기도 수원시 장안구 파장동', '경기도 수원시'],
    ['47150', '경상북도 김천시 평화동', '경상북도 김천시'],
  ])('지역코드 "%s"와 %s이면 %s다', (code, address, expected) => {
    expect(jurisdictionOf(code, address)).toBe(expected)
  })
})

describe('regionName', () => {
  it.each([
    ['', '국토의 계획 및 이용에 관한 법률 시행령', '전국'],
    ['12', '전남광주통합특별시 도시계획 조례', '전남광주통합특별시'],
    ['48740', '창녕군계획 조례', '경상남도 창녕군'],
    ['52130', '군산시 도시계획 조례', '전북특별자치도 군산시'],
    ['27710', '대구광역시 달성군 건축 조례', '대구광역시 달성군'],
    ['26710', '부산광역시 기장군 건축 조례', '부산광역시 기장군'],
    ['41110', '경기도 수원시 건축 조례', '경기도 수원시'],
    ['12890', '완도군 군계획 조례', '전남광주통합특별시 완도군'],
  ])('지역코드 "%s"의 %s는 %s다', (code, title, expected) => {
    expect(regionName(code, title)).toBe(expected)
  })
})

describe('toSourceArticle', () => {
  it.each([
    ['제59조', '건폐율 제4호', '제59조제4호'],
    ['제84조', '건폐율 제1항제4호', '제84조제1항제4호'],
    ['제59조', '용적률 본문', '제59조'],
    ['제59조', '건폐율 제4호#2', '제59조제4호'],
    ['별표 27', '건폐율 별표 27제1호', '별표 27제1호'],
    ['별표 27', '건폐율 제1호', '별표 27 제1호'],
    ['별표 (별지서식)', '별표 5 본문', '별표 5'],
    ['별표 5', '본문', '별표 5'],
    ['제19조', '영 별표 1 제2호', '제19조, 영 별표 1 제2호'],
    ['제37조', '제1항 단서', '제37조제1항 단서'],
  ])('%s와 "%s"는 %s다', (path, itemKey, expected) => {
    expect(toSourceArticle(path, itemKey)).toBe(expected)
  })
})
