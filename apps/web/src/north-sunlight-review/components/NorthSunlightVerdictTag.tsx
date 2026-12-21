import type {NorthSunlightVerdict} from '@archi/types'
import {Tag} from 'antd'
import type {FunctionComponent} from 'react'

const VERDICT: Record<NorthSunlightVerdict, {label: string; color: string}> = {
  COMPLIANT: {label: '적합', color: 'success'},
  NON_COMPLIANT: {label: '부적합', color: 'error'},
  NEEDS_REVIEW: {label: '검토필요', color: 'warning'},
  NOT_APPLICABLE: {label: '해당없음', color: 'default'},
}

/** 정북 일조 판정 결과 태그. */
const NorthSunlightVerdictTag: FunctionComponent<{
  verdict: NorthSunlightVerdict
}> = ({verdict}) => (
  <Tag color={VERDICT[verdict].color}>{VERDICT[verdict].label}</Tag>
)

export default NorthSunlightVerdictTag
