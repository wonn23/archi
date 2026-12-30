import type {ProvisionRevisionResult} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {currentVersions} from '@/law/utils/current-version'
import {dropSuperseded} from './drop-superseded'
import {usableRuleStatuses} from './usable-rule-statuses'

describe('usableRuleStatuses', () => {
  it.each([
    ['개발', {NODE_ENV: 'development'}, ['확인', '초안']],
    ['운영', {NODE_ENV: 'production'}, ['확인']],
    [
      '운영에서 켬',
      {NODE_ENV: 'production', RULE_DRAFTS_ENABLED: 'true'},
      ['확인', '초안'],
    ],
    [
      '개발에서 끔',
      {NODE_ENV: 'development', RULE_DRAFTS_ENABLED: 'false'},
      ['확인'],
    ],
  ])('%s', (_, env, expected) => {
    expect(usableRuleStatuses(env as NodeJS.ProcessEnv)).toEqual(expected)
  })
})

const version = (
  serialNo: string,
  effectiveDate: string,
  promulgatedDate = effectiveDate,
) => ({
  lawId: '1',
  law: {kind: '법령' as const, officialId: '1'},
  serialNo,
  promulgationNo: serialNo,
  effectiveDate,
  promulgatedDate,
})

describe('currentVersions', () => {
  it('시행 예정 버전은 빼고 가장 늦게 시행된 버전을 고른다', () => {
    const versions = [
      version('10', '2026-01-01'),
      version('30', '2027-02-01'),
      version('20', '2026-12-24'),
    ]
    expect(currentVersions(versions, '2026-12-28').get('1')?.serialNo).toBe(
      '20',
    )
    expect(currentVersions(versions, '2027-02-01').get('1')?.serialNo).toBe(
      '30',
    )
  })

  it('시행일이 같으면 나중에 공포된 버전, 공포일도 같으면 일련번호가 큰 버전이다', () => {
    const versions = [
      version('9', '2026-01-01', '2025-12-30'),
      version('100', '2026-01-01', '2025-12-31'),
      version('99', '2026-01-01', '2025-12-31'),
    ]
    expect(currentVersions(versions, '2026-01-01').get('1')?.serialNo).toBe(
      '100',
    )
  })

  it('기준일까지 시행된 버전이 없는 법은 빠진다', () => {
    expect(
      currentVersions([version('1', '2027-01-01')], '2026-12-28').size,
    ).toBe(0)
  })
})

const setRule = (
  ruleSetId: string,
  result: ProvisionRevisionResult,
  maxPercent = '60',
  regionCode = '4413',
) => ({
  ruleSetId,
  regionCode,
  revision: {result},
  rule: {
    provisionId: '7',
    itemKey: '건폐율 제1호',
    conditions: {all: [], otherwise: false},
    result: {maxPercent},
  },
})

describe('dropSuperseded', () => {
  it('기준일의 글과 같은 묶음이 있으면 개정 전후의 다른 묶음은 뺀다', () => {
    const rules = [setRule('1', '변경없음'), setRule('2', '변경됨', '50')]
    expect(dropSuperseded(rules).map(({ruleSetId}) => ruleSetId)).toEqual(['1'])
  })

  it('맞는 묶음이 없으면 개정됐다는 것을 알 수 있게 남긴다', () => {
    expect(dropSuperseded([setRule('1', '변경됨')])).toHaveLength(1)
  })

  it('같은 내용의 미결 검토를 이전 묶음의 확인으로 가리지 않는다', () => {
    const checked = {...setRule('1', '변경없음'), reviewStatus: '확인'}
    const pending = {...setRule('2', '변경없음'), reviewStatus: '재검토필요'}
    expect(dropSuperseded([checked, pending])).toEqual([pending])
  })

  it('두 묶음의 근거와 내용이 모두 같으면 한 번만 쓴다', () => {
    const rules = [setRule('1', '변경없음'), setRule('2', '변경없음')]
    expect(dropSuperseded(rules)).toHaveLength(1)
  })

  it('다른 지역의 묶음은 서로 영향을 주지 않는다', () => {
    const rules = [
      setRule('1', '변경없음'),
      setRule('2', '변경됨', '60', '47150'),
    ]
    expect(dropSuperseded(rules)).toHaveLength(2)
  })
})
