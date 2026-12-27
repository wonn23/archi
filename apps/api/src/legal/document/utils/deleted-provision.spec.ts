import {describe, expect, it} from 'vitest'
import {isDeletedProvision, isUnclearDeletion} from './deleted-provision'
import type {ProvisionKind} from './provision'

const provision = (
  kind: ProvisionKind,
  path: string,
  text: string,
  title: string | null = null,
) => ({kind, path, text, title})

const annex = (title: string) => provision('별표', '별표 7', '', title)

describe('isDeletedProvision', () => {
  it.each([
    provision('조', '제8조', '제8조 삭제 <2009.8.5>'),
    provision('조', '제8조', '제8조 삭제'),
    provision('조', '제8조', '제8조 <삭제 2026.1.1>'),
    provision('조', '제8조', '제8조(목적)(삭제 2015.3.16.)', '목적'),
    provision('조', '제8조', '제8조 〈삭 제 2019.2.20〉'),
    // 표시가 제목으로 온 조
    provision('조', '제8조', '제8조(삭제 2020.6.10.)', '삭제 2020.6.10.'),
    provision('조', '제8조', '제8조부터 제10조까지 삭제 <2026.1.1>'),
    provision('조', '제17조', '제17조 ,제18조(삭제 2014.10.01)'),
    provision(
      '조',
      '제84조',
      '제84조 삭제(2016.10.31.) [종전 제84조는 제81조의3으로 이동(2016.10.31.)]',
    ),
    provision('항', '제1조제3항', '③ <삭제 2016.12.30> [본조신설 2013.4.1.]'),
    provision('항', '제1조제2항', '② <개정 2010.2.12.> 삭제 <2018.2.28.>'),
    provision('호', '제9조제1호', '1.~ 12. 삭제 (2014.9.22)'),
    provision('호', '제9조제1호', '1. (호 삭제2014.10.01)'),
    provision('목', '제9조제1호거목', '거. 삭제 <2015.5.18>'),
    provision('절', '제6장제1절', '제1절 경관지구 <삭제 2014.12.31>'),
    annex('[별표 7] 삭제'),
    annex('[별표 7] - 삭제'),
    annex('별표 7 <삭제 2012.3.26.>'),
    annex('삭제 &lt;2013.12.12&gt;'),
    annex('[별표 7]건축할 수 있는 건축물<삭제 2023.7.13.>'),
  ])('$kind "$text$title"은 삭제다', (item) => {
    expect(isDeletedProvision(item)).toBe(true)
    expect(isUnclearDeletion(item)).toBe(false)
  })

  it.each([
    provision('호', '제1조제1호', '1. 영업표지물의 제거 또는 삭제'),
    provision('조', '제8조', '제8조(정보의 삭제)', '정보의 삭제'),
    provision('호', '제1조제3호', '3. 자연공원: 100퍼센트 <단서삭제 2015.1.1>'),
    provision('조', '제8조', '제8조(특례) <본문삭제 2014.12.29>', '특례'),
    provision('목', '제1조제1호가목', '가. 서류 1) 삭제 <2022.8.17> 2) 증명서'),
    provision('부칙', '부칙 1', '부칙 삭제 <2009.8.5>'),
    annex('[별표 7] 사고지 삭제 방법'),
  ])('$kind "$text$title"은 삭제가 아니고 확인할 것도 아니다', (item) => {
    expect(isDeletedProvision(item)).toBe(false)
    expect(isUnclearDeletion(item)).toBe(false)
  })

  it('삭제한 번호를 나중에 다시 신설했으면 삭제가 아니다', () => {
    const text = '③ <삭제 2013.4.5.> <신설 2021.9.30.>'
    expect(isDeletedProvision(provision('항', '제1조제3항', text))).toBe(false)
  })
})

describe('isUnclearDeletion', () => {
  it.each([
    provision('항', '제1조제3항', '③ 위원은 과장이 된다. <삭제 2019.9.27.>'),
    provision('조', '제43조', '제43조 삭제<2018.6.14.> 44조 삭제<2018.6.14.>'),
  ])('글이 남았는데 삭제 표시가 있으면 확인하게 한다: $text', (item) => {
    expect(isDeletedProvision(item)).toBe(false)
    expect(isUnclearDeletion(item)).toBe(true)
  })
})
