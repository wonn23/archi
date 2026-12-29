/** 저장된 규칙의 조건을 사람이 읽는 문장으로 바꾼다. 모르는 조건은 빠뜨리지 않고 오류로 알린다. */
import {areaLimitText} from '@/common/review/format-area'
import {RuleConditionError} from '@/common/errors/rule.error'
import type {RuleCondition} from '@/rule/entities/rule.entity'

type FieldCondition = Extract<RuleCondition, {field: string}>

const LIMIT_WORDS: Record<string, string> = {
  '>=': '이상',
  '>': '초과',
  '<=': '이하',
  '<': '미만',
}

/** 숫자를 견주는 항목의 이름과 단위 */
const NUMBERS: Record<string, {label: string; unit: string}> = {
  층수: {label: '층수', unit: '층'},
  높이m: {label: '건축물 높이', unit: 'm'},
  도로너비m: {label: '도로 너비', unit: 'm'},
  '1층바닥높이m': {label: '1층 바닥 높이', unit: 'm'},
  지붕물매: {label: '지붕 물매', unit: ''},
}

const AREAS: Record<string, string> = {
  용도바닥면적합계: '해당 용도 바닥면적 합계',
  바닥면적: '바닥면적 합계',
  대지면적: '대지면적',
}

const NAMES: Record<string, string> = {
  용도: '용도',
  용도지역: '용도지역',
  대지구분: '대지 구분',
  구역: '구역',
}

const describeArea = (label: string, op: string, value: string): string => {
  if (op === '>=') return `${label} ${areaLimitText(value, '이상', '초과')}`
  if (op === '<') return `${label} ${areaLimitText(value, '미만', '이하')}`
  return `${label} ${areaLimitText(value, LIMIT_WORDS[op]!, LIMIT_WORDS[op]!)}`
}

const describeField = (condition: FieldCondition): string => {
  const {field, op, value} = condition
  if (op === 'manual') return `${String(value)} (직접 확인)`
  if (field === '그밖의조건') {
    const {label} = value as {label: string}
    return op === '맞으면제외' ? `${label}이면 제외` : label
  }
  if (field === '조건구분') {
    const {flag, note} = value as {flag: string; note: string | null}
    return note ? `${flag}: ${note}` : flag
  }
  if (field === '성장관리계획·지구단위계획수립') {
    return `성장관리계획이나 지구단위계획을 수립${value === true ? '한' : '하지 않은'} 지역`
  }
  const name = NAMES[field]
  if (name) {
    const names = [value].flat().join(', ')
    return op === 'notIn' ? `${name}: ${names} 제외` : `${name}: ${names}`
  }
  const word = LIMIT_WORDS[op]
  const area = AREAS[field]
  if (area && word) return describeArea(area, op, String(value))
  const number = NUMBERS[field]
  RuleConditionError.assert(number && word, undefined, {field, op})
  const {label, unit} = number
  return `${label} ${String(value)}${unit} ${word}`
}

export const describeCondition = (condition: RuleCondition): string => {
  if ('all' in condition) {
    return `(${condition.all.map(describeCondition).join(' 그리고 ')})`
  }
  if ('any' in condition) {
    return `(${condition.any.map(describeCondition).join(' 또는 ')})`
  }
  if ('not' in condition)
    return `다음이 아닐 것: ${describeCondition(condition.not)}`
  return describeField(condition)
}
