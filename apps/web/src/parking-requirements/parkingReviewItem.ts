/** 부설주차장 산출 결과를 검토 항목 공통 틀에 맞춘다. */
import type {
  ParkingRequirement,
  ParkingRequirementEvidence,
  ReviewApplicability,
  ReviewItem,
  ReviewSource,
} from '@archi/types'
import {roundNumber} from '@/lib/roundNumber'
import {
  CALCULATION_NOTES,
  calculationText,
  spacesText,
} from '@/parking-requirements/parkingFormat'

const PARKING_CATEGORY = '주차'
export const PARKING_TITLE = '부설주차장 최소 대수'

/** 확정된 0대(면제이거나 설치기준에 못 미침)는 설치 의무가 없다는 뜻이다. */
const toApplicability = ({
  status,
  minSpaces,
}: ParkingRequirement): ReviewApplicability => {
  if (status === '확인필요') return '확인필요'
  return minSpaces === 0 ? '해당없음' : '해당'
}

const toSource = (
  evidence: ParkingRequirementEvidence,
  /** 최소 대수를 낸 기준인지. 아니면 비교용이다. */
  isBasis: boolean,
): ReviewSource => {
  const {
    authorityLevel,
    jurisdiction,
    sourceTitle,
    sourceArticle,
    sourceUrl,
    effectiveFrom,
    verificationStatus,
    facilityText,
    criteriaText,
    calculation,
    rawSpaces,
    spaces,
  } = evidence
  const result = calculation
    ? calculationText(calculation, rawSpaces)
    : spacesText(spaces)
  return {
    authorityLevel,
    jurisdiction,
    sourceTitle,
    sourceArticle,
    sourceUrl,
    effectiveFrom,
    verificationStatus,
    summary: [
      `${isBasis ? '적용' : '비교'}: ${result}`,
      `시설물: ${facilityText}`,
      `설치기준: ${criteriaText}`,
    ],
    sourceText: `${facilityText}\n${criteriaText}`,
  }
}

export const toParkingReviewItem = (data: ParkingRequirement): ReviewItem => {
  const {
    minSpaces,
    rawSpaces,
    calculation,
    basisLevel,
    jurisdiction,
    buildingUse,
    facilityAreaSqm,
    referenceDate,
    evidence,
    reasons,
    notices,
    usesDraftRules,
  } = data
  const isReference = basisLevel === '시행령'
  const spaces = spacesText(minSpaces)
  return {
    key: 'parking',
    category: PARKING_CATEGORY,
    title: PARKING_TITLE,
    applicability: toApplicability(data),
    headline: isReference ? `${spaces}(시행령 참고값)` : spaces,
    conclusions: [
      isReference
        ? `최소 대수: ${spaces}. 시행령 기준 참고값(조례 확인 필요)`
        : `최소 대수: ${spaces}`,
      `용도: ${buildingUse}, 시설면적: ${roundNumber(facilityAreaSqm)}㎡`,
      `관할 조례: ${jurisdiction ?? '없음'}, 법규 기준일: ${referenceDate}`,
    ],
    calculation: calculation ? calculationText(calculation, rawSpaces) : null,
    legalBasis: evidence.map((item, index) =>
      toSource(item, index === 0 && basisLevel !== null),
    ),
    districtPlan: null,
    judgments: [],
    reasons,
    notices: [...notices, ...CALCULATION_NOTES],
    usesDraftRules,
  }
}
