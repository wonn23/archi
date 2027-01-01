import type {LegalChange, LegalChangeRule} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {escapeSlack, toSlackMessage} from './slack-message'

const rule = (overrides: Partial<LegalChangeRule> = {}): LegalChangeRule => ({
  ruleSetId: '7',
  type: '대지안의공지',
  jurisdiction: '경상북도 김천시',
  ruleCount: 12,
  sourceArticles: ['김천시 건축 조례 별표 4'],
  result: '변경됨',
  changedArticles: ['별표 4'],
  ...overrides,
})

const change = (overrides: Partial<LegalChange> = {}): LegalChange => ({
  id: '1',
  documentName: '김천시 건축 조례',
  previousName: null,
  localGovernmentName: '경상북도 김천시',
  previousEffectiveFrom: '2025-12-26',
  promulgatedDate: '2027-01-20',
  effectiveFrom: '2027-03-01',
  isUpcoming: true,
  isAbolished: false,
  sourceUrl: 'https://www.law.go.kr/a?b=1&c=2',
  detectedAt: '2027-01-21T19:00:00.000Z',
  articles: [
    {article: '제12조', kind: '수정'},
    {article: '별표 4', kind: '수정'},
    {article: '제40조의2', kind: '추가'},
  ],
  rules: [rule()],
  handledRules: [],
  ...overrides,
})

const messageOf = (item: LegalChange, isReminder = false) =>
  toSlackMessage({
    notices: [{change: item, isReminder}],
    failures: [],
    webUrl: null,
  })

describe('toSlackMessage', () => {
  it('알릴 개정도 실패도 없으면 보내지 않는다', () => {
    expect(
      toSlackMessage({notices: [], failures: [], webUrl: 'https://archi.test'}),
    ).toBeNull()
  })

  it('법 이름·공포일·시행일·바뀐 조문·규칙 묶음·원문과 확인 실패를 한 글로 묶는다', () => {
    const message = toSlackMessage({
      notices: [{change: change(), isReminder: false}],
      failures: [{target: '○○시 도시계획 조례', reason: 'LawConnectionError'}],
      webUrl: 'https://archi.test/',
    })
    expect(message).toBe(
      [
        '[ARCHI] 법령 개정 1건, 재확인할 규칙 묶음 1개',
        [
          '*김천시 건축 조례* (경상북도, 2027-01-20 공포, 2027-03-01 시행 예정)',
          '• 신설: 제40조의2',
          '• 변경: 제12조, 별표 4',
          '• 재확인할 규칙: 대지안의공지(경상북도 김천시) ← 별표 4',
          '<https://www.law.go.kr/a?b=1&amp;c=2|원문 보기>',
        ].join('\n'),
        '확인 실패:\n• ○○시 도시계획 조례 - LawConnectionError',
        '<https://archi.test/admin/legal-changes|ARCHI에서 확인>',
      ].join('\n\n'),
    )
  })

  it('개정이 없어도 확인에 실패했으면 알린다', () => {
    const failures = [{target: '건축법', reason: 'LawConnectionError'}]
    expect(toSlackMessage({notices: [], failures, webUrl: null})).toBe(
      '[ARCHI] 법령 개정 확인 실패 1건\n\n확인 실패:\n• 건축법 - LawConnectionError',
    )
  })

  it('개정이 없어도 임베딩이 빠진 법이 있으면 알린다', () => {
    const input = {notices: [], failures: [], webUrl: null}
    const unembeddedLaws = Array.from({length: 12}, (_, index) => `법 ${index}`)
    const message = toSlackMessage({...input, unembeddedLaws})
    expect(message).toContain('[ARCHI] 법령 임베딩 필요')
    expect(message).toContain('*임베딩이 필요한 법 12개* 법 0, 법 1')
    expect(message).toContain('외 2개')
    expect(message).toContain('embed:laws --missing')
    expect(toSlackMessage({...input, unembeddedLaws: []})).toBeNull()
  })

  it('같은 조문에 걸린 여러 지역은 모아 적고 연계 조문임을 밝힌다', () => {
    const rules = Array.from({length: 7}, (_, index) =>
      rule({
        ruleSetId: String(index),
        jurisdiction: `지역${index}`,
        result: '연계변경',
        changedArticles: ['제58조'],
      }),
    )
    const message = messageOf(change({localGovernmentName: null, rules}))
    expect(message).toContain('재확인할 규칙 묶음 7개')
    expect(message).toContain(
      '대지안의공지(지역0, 지역1, 지역2, 지역3, 지역4, 외 2곳) ← 제58조 (연계 조문)',
    )
  })

  it('폐지·이름 변경·부칙만 바뀐 개정·시행일 알림을 구분한다', () => {
    const abolished = change({isAbolished: true, articles: [], rules: []})
    expect(messageOf(abolished)).toContain('법령 폐지 1건')
    expect(messageOf(abolished)).toContain('2027-03-01 폐지 예정')
    expect(messageOf(abolished)).toContain('대신 적용할 규정이 있는지')
    const renamed = change({previousName: '옛 조례', articles: [], rules: []})
    expect(messageOf(renamed)).toContain('이름 변경: 옛 조례에서')
    expect(messageOf(renamed)).toContain('조문 변경 없음(부칙 등)')
    expect(messageOf(change({isUpcoming: false}), true)).toContain(
      '2027-03-01 시행됨, 아직 재확인하지 않음',
    )
  })

  it('규칙이 걸린 개정을 먼저 적고 10건이 넘으면 나머지는 수만 적는다', () => {
    const others = Array.from({length: 11}, (_, index) =>
      change({documentName: `그 밖의 법 ${index}`, rules: []}),
    )
    const message = toSlackMessage({
      notices: [...others, change()].map((item) => ({
        change: item,
        isReminder: false,
      })),
      failures: [],
      webUrl: null,
    })!
    expect(message.indexOf('김천시 건축 조례')).toBeLessThan(
      message.indexOf('그 밖의 법 0'),
    )
    expect(message).toContain('외 2건')
  })

  it('법령 글의 꺾쇠를 슬랙 태그로 읽지 않게 바꾼다', () => {
    expect(escapeSlack('제1조 <개정> & 제2조')).toBe(
      '제1조 &lt;개정&gt; &amp; 제2조',
    )
  })
})
