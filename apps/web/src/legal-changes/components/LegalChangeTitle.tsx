import type {LegalChange} from '@archi/types'
import ChangeChip from './ChangeChip'

const LegalChangeTitle = ({change}: {change: LegalChange}) => {
  const {
    documentName,
    localGovernmentName,
    effectiveFrom,
    isUpcoming,
    isAbolished,
    rules,
    articles,
    handledRules = [],
  } = change
  return (
    <div className='rule-evidence flex flex-wrap items-center justify-between gap-2'>
      <div className='flex min-w-0 flex-1 basis-64 flex-col gap-1'>
        <span className='strong'>{documentName}</span>
        <div className='secondary flex flex-wrap gap-x-3 gap-y-1'>
          {!isAbolished && <span>변경 조문 {articles.length}개</span>}
          {localGovernmentName && <span>{localGovernmentName}</span>}
          <span>
            {isAbolished ? '폐지일' : '시행일'} {effectiveFrom}
          </span>
        </div>
      </div>
      <div className='flex flex-wrap items-center gap-1.5'>
        {isUpcoming && (
          <ChangeChip tone='info'>
            {isAbolished ? '폐지 예정' : '시행 예정'}
          </ChangeChip>
        )}
        {isAbolished && !isUpcoming && (
          <ChangeChip tone='error'>폐지됨</ChangeChip>
        )}
        {rules.length > 0 && (
          <ChangeChip tone='warning'>
            재확인 규칙 묶음 {rules.length}개
          </ChangeChip>
        )}
        {handledRules.length > 0 && (
          <ChangeChip tone='info'>처리 {handledRules.length}개</ChangeChip>
        )}
      </div>
    </div>
  )
}
export default LegalChangeTitle
