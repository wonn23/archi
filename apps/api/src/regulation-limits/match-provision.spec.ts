import {verifiedAnnexText} from '@/legal/sync/utils/verified-ordinance-annexes'
import {splitJoinedItems} from '@/legal/sync/utils/split-provisions'
import {REGULATION_LIMIT_RULE_SEEDS} from './seed/regulation-limit-rules'
import {describe, expect, it} from 'vitest'
import {matchProvision, type ProvisionSource} from './utils/match-provision'

const RULE = {
  effectiveFrom: '2026-02-26',
  sourceArticle: '제64조제1항제4호',
  sourceText: '4. 제2종일반주거지역 : 250퍼센트 이하',
}

const source = (
  path: string,
  text: string,
  overrides: Partial<ProvisionSource> = {},
): ProvisionSource => ({
  effectiveDate: '2026-02-26',
  hasContent: true,
  provisions: new Map([[path, {id: '7', text, fullText: text}]]),
  ...overrides,
})

describe('matchProvision', () => {
  it('시행일·조문·원문이 모두 맞으면 연결한다. 개정 표시와 띄어쓰기는 보지 않는다', () => {
    const text = '4. 제2종일반주거지역: 250퍼센트 이하 <단서삭제 2007.3.2>'
    expect(matchProvision(RULE, source(RULE.sourceArticle, text))).toEqual({
      provisionId: '7',
      reason: null,
    })
  })

  it('하나라도 다르면 연결하지 않고 이유를 알린다', () => {
    const {sourceArticle, sourceText} = RULE
    const reasonOf = (value: ProvisionSource | null) =>
      matchProvision(RULE, value).reason
    expect(reasonOf(null)).toBe('버전 없음')
    expect(
      reasonOf(
        source(sourceArticle, sourceText, {effectiveDate: '2027-02-01'}),
      ),
    ).toBe('시행일 다름(규칙 2026-02-26, 법제처 2027-02-01)')
    expect(
      reasonOf(source(sourceArticle, sourceText, {hasContent: false})),
    ).toBe('본문 저장 안 됨')
    expect(reasonOf(source('제64조', sourceText))).toBe('조문 없음')
    expect(
      reasonOf(source(sourceArticle, '4. 제2종일반주거지역 : 200퍼센트 이하')),
    ).toBe('원문 다름')
  })

  it('시드가 하위 목의 글까지 적었으면 목까지 이은 글과 비교한다', () => {
    const {sourceArticle} = RULE
    const text = '7. 중심상업지역 : 1,000퍼센트 이하(다만, 각 목에 따른다)'
    const item = '가. 공동주택 : 500퍼센트 이하'
    const provisions = new Map([
      [sourceArticle, {id: '7', text, fullText: `${text}\n${item}`}],
    ])
    const idOf = (sourceText: string) =>
      matchProvision(
        {...RULE, sourceText},
        source(sourceArticle, text, {provisions}),
      ).provisionId
    expect(idOf(text)).toBe('7')
    expect(idOf(`${text}${item}`)).toBe('7')
    expect(idOf(`${text}가. 공동주택 : 600퍼센트 이하`)).toBeNull()
  })

  it('별표가 근거인 규칙은 별표 행에 원문이 들어 있는지로 본다', () => {
    const rule = {
      ...RULE,
      sourceArticle: '제46조 별표 24제1호',
      sourceText: '1. 제1종전용주거지역 : 50퍼센트',
    }
    expect(
      matchProvision(
        rule,
        source('별표 24', '일반기준\n1. 제1종전용주거지역 : 50퍼센트\n2. …'),
      ).provisionId,
    ).toBe('7')
    expect(matchProvision(rule, source('별표 24', '')).reason).toBe(
      '별표가 파일로만 있어 원문 확인 불가',
    )
  })
})

describe('검증된 별표 원문', () => {
  it.each([
    ['2120867', '별표 24', '163373187', 42],
    ['2110201', '별표 27', '170836987', 21],
    ['2110201', '별표 28', '170836989', 21],
  ] as const)(
    '%s %s는 대조한 첨부와 연번 및 전체 행이 같아야 한다',
    (serial, path, seq, count) => {
      const files = [
        {
          format: 'HWP',
          url: 'https://www.law.go.kr/flDownload.do?gubun=ELIS&flSeq=' + seq,
        },
      ]
      const text = verifiedAnnexText(serial, path, files)
      expect(verifiedAnnexText('다른시행본', path, files)).toBe('')
      expect(
        verifiedAnnexText(serial, path, [
          {format: 'HWP', url: files[0]!.url + '0'},
        ]),
      ).toBe('')
      const rules = REGULATION_LIMIT_RULE_SEEDS.filter(
        (r) => r.officialId === serial && r.sourceArticle.includes(path),
      )
      expect(rules).toHaveLength(count)
      for (const rule of rules) {
        const doc = source(path, text, {effectiveDate: rule.effectiveFrom})
        expect(matchProvision(rule, doc).provisionId).toBe('7')
        expect(
          matchProvision(
            {...rule, sourceText: rule.sourceText.slice(0, -1)},
            doc,
          ).provisionId,
        ).toBeNull()
        expect(
          matchProvision(
            {
              ...rule,
              sourceArticle: rule.sourceArticle.replace(/\d+(호)?$/, '99$1'),
            },
            doc,
          ).provisionId,
        ).toBeNull()
      }
    },
  )
  it('성주군의 연속된 두 호는 분리하고 단서 안의 인용은 보존한다', () => {
    const a =
      '19. 계획관리지역 : 100퍼센트 이하. 다만, 법 제75조의3제3항에 따라 125퍼센트 이하.'
    const b = '20. 농림지역 : 80퍼센트 이하'
    expect(splitJoinedItems(a + ' ' + b)).toEqual([a, b])
    expect(splitJoinedItems(a)).toEqual([a])
  })
})

describe('CW-BCR-001 창원시 별표 오연결 회귀', () => {
  const rule = REGULATION_LIMIT_RULE_SEEDS.find(
    (r) =>
      r.officialId === '2110201' &&
      r.metric === '건폐율' &&
      r.zoningDistrict === '제1종일반주거지역',
  )!
  const text = verifiedAnnexText('2110201', '별표 27', [
    {
      format: 'HWP',
      url: 'https://www.law.go.kr/flDownload.do?gubun=ELIS&flSeq=170836987',
    },
  ])
  const doc = source('별표 27', text, {effectiveDate: rule.effectiveFrom})
  const fourth = '4. 제2종 일반주거지역 : 60퍼센트'
  it('두 행 모두 60%이지만 제1종 규칙은 제3호에만 연결한다', () => {
    expect(text).toContain(fourth)
    expect(matchProvision(rule, doc).provisionId).toBe('7')
    const wrong = {
      ...rule,
      sourceArticle: '제58조 별표 27제4호',
      sourceText: fourth,
    }
    expect(matchProvision(wrong, doc)).toEqual({
      provisionId: null,
      reason: '창원시 용도지역·지표·별표·호 불일치',
    })
    expect(
      matchProvision({...wrong, zoningDistrict: '제2종일반주거지역'}, doc)
        .provisionId,
    ).toBe('7')
  })
  it.each([
    {metric: '용적률'},
    {zoningDistrict: '제2종일반주거지역'},
    {sourceArticle: '제60조 별표 27제3호'},
    {sourceArticle: '제58조 별표 28제3호'},
  ])('지역·지표·위치 중 하나만 달라도 거부한다 %o', (patch) => {
    expect(matchProvision({...rule, ...patch}, doc).provisionId).toBeNull()
  })
})
