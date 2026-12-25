import type {LegalChange, LegalChangeRule} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {escapeSlack, toSlackMessage} from './slack-message'

const RULE = {
  ruleId: '7',
  changedArticles: ['제59조제4호'],
  result: '변경됨',
  zoningDistrict: '제2종일반주거지역',
  metric: '건폐율',
  maxPercent: 60,
} as unknown as LegalChangeRule

const change = (overrides: Partial<LegalChange> = {}): LegalChange =>
  ({
    id: '1',
    documentName: '김천시 도시계획 조례',
    localGovernmentName: '경상북도 김천시',
    effectiveFrom: '2027-03-01',
    isUpcoming: true,
    sourceUrl: 'https://www.law.go.kr/a?b=1&c=2',
    articles: ['제12조', '제12조제1항', '제59조제4호', '별표 3'].map(
      (article) => ({
        article,
        kind: '수정',
      }),
    ),
    rules: [RULE],
    unlinkedRuleCount: 0,
    ...overrides,
  }) as unknown as LegalChange

const first = (item: LegalChange) => ({change: item, isReminder: false})
const OPTIONS = {failures: [], checkedCount: 160, webUrl: 'https://archi.test/'}

describe('toSlackMessage', () => {
  it('알릴 개정도 실패도 없으면 변경사항 없음과 확인한 수를 적는다', () => {
    expect(toSlackMessage({...OPTIONS, notices: []})).toBe(
      '[ARCHI] 법령 변경사항 없음 (법령·조례 160개 확인)\n\n<https://archi.test/admin/legal-changes|ARCHI에서 확인>',
    )
  })

  it('재확인할 규칙·관계없는 변경·링크·확인 실패를 한 글로 묶는다', () => {
    const text = toSlackMessage({
      ...OPTIONS,
      notices: [first(change())],
      failures: [{target: '○○시 도시계획 조례', reason: 'LawConnectionError'}],
    })
    expect(text).toBe(
      [
        '[ARCHI] 법령 개정 1건, 재확인할 규칙 1개',
        [
          '*김천시 도시계획 조례* (경상북도, 2027-03-01 시행 예정)',
          '• 제59조제4호 수정 → 제2종일반주거지역 건폐율, 현재 규칙 60%',
          '규칙과 관계없는 변경: 제12조, 별표 3',
          '<https://www.law.go.kr/a?b=1&amp;c=2|원문 보기>',
        ].join('\n'),
        '확인 실패:\n• ○○시 도시계획 조례 - LawConnectionError',
        '<https://archi.test/admin/legal-changes|ARCHI에서 확인>',
      ].join('\n\n'),
    )
  })

  it('폐지는 폐지일과 연결된 규칙 수만 적고, 시행 전이면 폐지 예정이라고 적는다', () => {
    const abolished = change({
      documentName: '광주광역시 도시계획 조례',
      localGovernmentName: '(구)광주광역시',
      effectiveFrom: '2026-12-17',
      isUpcoming: false,
      isAbolished: true,
      articles: [],
      rules: [RULE, {...RULE, ruleId: '8'}],
    })
    const messageOf = (item: LegalChange, isReminder = false) =>
      toSlackMessage({
        ...OPTIONS,
        webUrl: null,
        notices: [{change: item, isReminder}],
      })
    expect(messageOf(abolished)).toBe(
      [
        '[ARCHI] 법령 폐지 1건, 재확인할 규칙 2개',
        '*광주광역시 도시계획 조례* ((구)광주광역시, 2026-12-17 폐지됨)\n연결된 규칙 2개를 확인해야 합니다 · <https://www.law.go.kr/a?b=1&amp;c=2|원문 보기>',
      ].join('\n\n'),
    )
    expect(messageOf({...abolished, isUpcoming: true})).toContain(
      '2026-12-17 폐지 예정',
    )
    expect(messageOf(abolished, true)).toContain(
      '2026-12-17 폐지됨, 아직 재확인하지 않음',
    )
  })

  it('법령 글의 꺾쇠와 &를 바꿔 슬랙이 태그로 읽지 않게 한다', () => {
    expect(escapeSlack('A&B <개정 2027.1.1>')).toBe(
      'A&amp;B &lt;개정 2027.1.1&gt;',
    )
    const text = toSlackMessage({
      ...OPTIONS,
      notices: [first(change({documentName: '조례 <개정 2027.1.1>'}))],
    })
    expect(text).toContain('*조례 &lt;개정 2027.1.1&gt;*')
  })

  it('재확인할 규칙이 있는 개정을 먼저 10건까지 적고 나머지는 수로 적는다', () => {
    const others = Array.from({length: 11}, (_, index) =>
      first(change({id: `${index}`, documentName: `조례${index}`, rules: []})),
    )
    const text = toSlackMessage({
      ...OPTIONS,
      notices: [...others, first(change())],
    })
    expect(text.indexOf('김천시')).toBeLessThan(text.indexOf('조례0'))
    expect(text).toContain('외 2건')
    expect(text).not.toContain('조례10')
  })

  it('확인 실패만 있으면 실패 건수를 제목에 적는다', () => {
    const text = toSlackMessage({
      ...OPTIONS,
      notices: [],
      failures: [{target: '전체', reason: 'QueryFailedError'}],
      webUrl: null,
    })
    expect(text).toBe(
      '[ARCHI] 법령 개정 확인 실패 1건\n\n확인 실패:\n• 전체 - QueryFailedError',
    )
  })

  it('시행일 재알림, 연결되지 않은 규칙, 조문이 그대로인 개정을 구분해 적는다', () => {
    const reminder = toSlackMessage({
      ...OPTIONS,
      notices: [{change: change({isUpcoming: false}), isReminder: true}],
    })
    expect(reminder).toContain('2027-03-01 시행됨, 아직 재확인하지 않음')
    const unlinked = toSlackMessage({
      ...OPTIONS,
      notices: [first(change({rules: [], unlinkedRuleCount: 3}))],
    })
    expect(unlinked).toContain('자동으로 확인하지 못한 규칙 3개')
    const unchanged = toSlackMessage({
      ...OPTIONS,
      notices: [first(change({rules: [], articles: []}))],
    })
    expect(unchanged).toContain('조문 변경 없음(부칙 등)')
  })
})
