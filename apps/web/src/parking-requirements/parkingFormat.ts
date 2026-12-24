import {roundNumber} from '@/lib/roundNumber'

const MIN_DIGITS = 2
const MAX_DIGITS = 10

/** 대수를 가르는 기준(0.5 이상 올림, 총 1대 미만은 0대)에서 두 값이 같은 쪽인지 */
const isSameSide = (a: number, b: number): boolean =>
  Math.round(a) === Math.round(b) && a < 1 === b < 1

/**
 * 실제 계산값을 둘째 자리로 반올림한다.
 * 반올림한 값이 대수와 어긋나 보이면(2.4975 → 2.5인데 2대) 어긋나지 않을 때까지 자릿수를 늘린다.
 */
export const roundSpaces = (rawSpaces: string): string => {
  const raw = Number(rawSpaces)
  let digits = MIN_DIGITS
  while (digits < MAX_DIGITS && !isSameSide(Number(raw.toFixed(digits)), raw)) {
    digits += 1
  }
  return roundNumber(rawSpaces, digits)
}

/** 대수를 'N대'로 적는다. 시설면적만으로 정할 수 없으면 '산출 못 함' */
export const spacesText = (spaces: number | null): string =>
  spaces === null ? '산출 못 함' : `${spaces.toLocaleString('ko-KR')}대`

/**
 * 산정식을 읽는 데 필요한 끝수·시설면적 규정.
 * 끝수를 모두 1대로 보는 조례는 api가 산정식 뒤에 그 사실을 적는다.
 */
export const CALCULATION_NOTES = [
  '끝수: 소수점 이하 0.5 이상은 1대, 미만은 버림. 총 1대 미만은 0대(주차장법 시행령 별표 1 비고 제6호). 조례가 달리 정하면 산정식에 적습니다.',
  '시설면적: 공용면적을 포함한 바닥면적 합계 − 주차장 면적(같은 비고 제2호). 여기서는 연면적 − 주차장 면적으로 계산합니다.',
]

/** 끝수 처리 안내. 화면에서는 CALCULATION_NOTES가 근거와 함께 한 번만 적는다. */
const ROUNDING_NOTE = / \((소수점 이하|총 1대 미만)[^)]*\)$/

/** api 계산식을 화면용으로 바꾼다. 실제값은 반올림하고 면적에는 천 단위 쉼표를 붙인다. */
export const calculationText = (
  calculation: string,
  rawSpaces: string | null,
): string => {
  const rounded =
    rawSpaces === null
      ? calculation
      : calculation.replace(
          `= ${rawSpaces} →`,
          `= ${roundSpaces(rawSpaces)}대 →`,
        )
  return rounded
    .replace(ROUNDING_NOTE, '')
    .replace(/\d+(\.\d+)?(?=㎡)/g, (area) => roundNumber(area, 4))
}
