import type {CurrentRule} from '@/rule/rule-query.service'

type RuleFixture = Partial<Omit<CurrentRule, 'rule'>> & {rule?: object}

/** 시험에 쓰는 김천시 조례 규칙 한 줄. 시험마다 다른 값만 준다. */
export const toCurrentRule = (values: RuleFixture = {}): CurrentRule => {
  const {rule, ...current} = values
  return {
    ruleSetId: '10',
    regionCode: '47150',
    status: '확인',
    path: '별표 4',
    sourceTitle: '김천시 건축 조례',
    sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1',
    promulgationNo: '1692',
    effectiveFrom: '2025-12-26',
    revision: {
      result: '변경없음',
      effectiveFrom: '2025-12-26',
      sourceUrl: '',
      changes: [],
    },
    revisionPlace: `${current.sourceTitle ?? '김천시 건축 조례'} ${current.path ?? '별표 4'}`,
    overtakenBasis: null,
    ...current,
    rule: {
      id: '1',
      itemKey: '제1호',
      quote: '',
      conditions: {all: [], otherwise: false},
      result: {},
      ...rule,
    },
  } as unknown as CurrentRule
}

/** 근거 조문이 바뀐 상태 */
export const CHANGED: CurrentRule['revision'] = {
  result: '변경됨',
  effectiveFrom: '2026-01-01',
  sourceUrl: '',
  changes: [],
}
