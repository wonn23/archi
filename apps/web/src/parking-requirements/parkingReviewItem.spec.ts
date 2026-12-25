import type {ParkingRequirement} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {toParkingReviewItem} from './parkingReviewItem'

const evidence = {
  jurisdiction: '경상북도 김천시',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1985395',
  facilityText: '2. 업무시설',
  criteriaText: '○시설면적 150㎡당 1대',
  effectiveFrom: '2024-11-14',
  effectiveTo: null,
  verificationStatus: '원문대조' as const,
  spaces: 7,
  rawSpaces: '6.6666666666666666667',
  calculation:
    '1000㎡ ÷ 150㎡ = 6.6666666666666666667 → 7대 (소수점 이하 0.5 이상은 1대, 미만은 버림)',
}

const REQUIREMENT: ParkingRequirement = {
  status: '확정',
  minSpaces: 7,
  rawSpaces: evidence.rawSpaces,
  calculation: evidence.calculation,
  basisLevel: '조례',
  jurisdiction: '경상북도 김천시',
  address: '경상북도 김천시 평화동',
  buildingUse: '공공업무시설',
  facilityAreaSqm: '1000',
  referenceDate: '2026-12-24',
  evidence: [
    {
      ...evidence,
      ruleId: '1',
      authorityLevel: '조례',
      sourceTitle: '김천시 주차장 설치 및 관리 조례',
      sourceArticle: '제17조제1항, 별표 6 제2호',
    },
    {
      ...evidence,
      ruleId: '2',
      authorityLevel: '시행령',
      jurisdiction: '전국',
      sourceTitle: '주차장법 시행령',
      sourceArticle: '제6조제1항, 별표 1 제2호',
    },
  ],
  reasons: [],
  notices: ['오피스텔에는 다른 기준이 적용됩니다.'],
}

describe('toParkingReviewItem', () => {
  it('대수·산정식·근거·안내를 빠뜨리지 않고 옮긴다', () => {
    const item = toParkingReviewItem(REQUIREMENT)
    expect(item).toMatchObject({
      applicability: '해당',
      headline: '7대',
      calculation: '1,000㎡ ÷ 150㎡ = 6.67대 → 7대',
    })
    const conclusions = item.conclusions.join()
    for (const text of ['7대', '공공업무시설', '1,000㎡', '2026-12-24']) {
      expect(conclusions).toContain(text)
    }
    expect(item.legalBasis.map(({jurisdiction}) => jurisdiction)).toEqual([
      '경상북도 김천시',
      '전국',
    ])
    expect(item.legalBasis.map(({summary}) => summary)).toEqual([
      [
        '적용: 1,000㎡ ÷ 150㎡ = 6.67대 → 7대',
        '시설물: 2. 업무시설',
        '설치기준: ○시설면적 150㎡당 1대',
      ],
      [
        '비교: 1,000㎡ ÷ 150㎡ = 6.67대 → 7대',
        '시설물: 2. 업무시설',
        '설치기준: ○시설면적 150㎡당 1대',
      ],
    ])
    expect(item.notices).toContain('오피스텔에는 다른 기준이 적용됩니다.')
    expect(item.notices.join()).toContain('끝수')
    expect(item.notices.join()).toContain('시설면적')
  })

  it('조례가 없으면 사유와 함께 시행령 참고값으로 보여 준다', () => {
    const item = toParkingReviewItem({
      ...REQUIREMENT,
      status: '확인필요',
      basisLevel: '시행령',
      jurisdiction: null,
      reasons: ['관할 조례가 없습니다.'],
    })
    expect(item).toMatchObject({
      applicability: '확인필요',
      headline: '7대(시행령 참고값)',
      reasons: ['관할 조례가 없습니다.'],
    })
    expect(item.conclusions.join()).toContain('관할 조례: 없음')
  })

  it('확정된 0대는 해당없음, 산출하지 못하면 확인필요다', () => {
    expect(
      toParkingReviewItem({...REQUIREMENT, minSpaces: 0}).applicability,
    ).toBe('해당없음')
    expect(
      toParkingReviewItem({
        ...REQUIREMENT,
        status: '확인필요',
        minSpaces: null,
        calculation: null,
        rawSpaces: null,
        basisLevel: null,
        evidence: [],
      }),
    ).toMatchObject({headline: '산출 못 함', calculation: null})
  })
})
