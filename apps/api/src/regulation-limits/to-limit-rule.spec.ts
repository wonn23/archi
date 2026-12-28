import type {CurrentRule} from '@/rule/rule-query.service'
import {expect, it} from 'vitest'
import {toLimitRule} from './utils/to-limit-rule'

it('규칙의 조건과 값을 엔진 입력으로 바꾸고 소수의 뒤 0을 지운다', () => {
  const current = {
    regionCode: '48870',
    status: '초안',
    path: '제30조',
    sourceTitle: '함양군 군계획 조례',
    sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1',
    effectiveFrom: '2026-12-24',
    revision: {result: '변경없음'},
    rule: {
      id: '5',
      itemKey: '용적률 제1항제19호',
      quote: '19. 계획관리지역 : 100퍼센트 이하',
      conditions: {
        all: [
          {field: '용도지역', op: '=', value: '계획관리지역'},
          {
            field: '조건구분',
            op: '=',
            value: {flag: '성장관리계획구역', note: '125퍼센트 이하'},
          },
        ],
        otherwise: false,
      },
      result: {
        metric: '용적률',
        maxPercent: '100.000',
        minPercent: null,
        provisos: [],
      },
    },
  } as unknown as CurrentRule

  expect(toLimitRule(current, '경상남도 함양군 함양읍 백연리')).toMatchObject({
    zoningDistrict: '계획관리지역',
    authorityLevel: '조례',
    jurisdiction: '경상남도 함양군',
    maxPercent: '100',
    minPercent: null,
    conditionFlag: '성장관리계획구역',
    conditionNote: '125퍼센트 이하',
    sourceArticle: '제30조제1항제19호',
    verificationStatus: '초안',
  })
})
