import type {LegalChange} from '@archi/types'
import {Tag} from 'antd'
import type {FunctionComponent} from 'react'

interface LegalChangeTitleProps {
  change: LegalChange
}

/** 개정된 법령명과 시행일. */
const LegalChangeTitle: FunctionComponent<LegalChangeTitleProps> = ({
  change,
}) => {
  const {
    documentName,
    localGovernmentName,
    effectiveFrom,
    isUpcoming,
    isAbolished,
    rules,
    unlinkedRuleCount,
  } = change
  return (
    <div className='flex flex-wrap items-center gap-2'>
      <span className='font-semibold'>{documentName}</span>
      {localGovernmentName && (
        <span className='text-sm text-gray-500'>{localGovernmentName}</span>
      )}
      <span className='text-sm'>
        {effectiveFrom} {isAbolished ? '폐지' : '시행'}
      </span>
      {isUpcoming && (
        <Tag color='blue'>{isAbolished ? '폐지 예정' : '시행 예정'}</Tag>
      )}
      {isAbolished && !isUpcoming && <Tag color='red'>폐지됨</Tag>}
      {rules.length > 0 && (
        <Tag color='red'>재확인할 규칙 {rules.length}개</Tag>
      )}
      {unlinkedRuleCount > 0 && (
        <Tag color='orange'>자동 확인 불가 {unlinkedRuleCount}개</Tag>
      )}
    </div>
  )
}

export default LegalChangeTitle
