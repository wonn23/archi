import type {ProvisionRevision} from '@archi/types'
import {Typography} from 'antd'
import type {FunctionComponent} from 'react'
import {formatArticle} from '@/regulation-limits/lawLink'

interface ProvisionRevisionNoticeProps {
  /** 규칙이 확인한 버전의 시행일 */
  previousEffectiveFrom: string
  revision: ProvisionRevision
}

/** 근거 조문이 바뀌었을 때 옛 조문과 새 조문을 나란히 보여 준다. 바뀐 것이 없으면 아무것도 그리지 않는다. */
const ProvisionRevisionNotice: FunctionComponent<
  ProvisionRevisionNoticeProps
> = ({previousEffectiveFrom, revision}) => {
  const {changes, effectiveFrom, sourceUrl} = revision
  if (changes.length === 0) return null
  return (
    <div className='flex flex-col gap-2 caption'>
      {changes.map(({article, previousText, currentText}) => (
        <div key={article} className='grid grid-cols-1 md:grid-cols-2 gap-2'>
          <div>
            <div className='strong'>
              옛 조문 {formatArticle(article)} ({previousEffectiveFrom} 시행)
            </div>
            <div className='whitespace-pre-wrap'>
              {previousText ?? '이 시행본에는 없던 조문입니다'}
            </div>
          </div>
          <div>
            <div className='strong'>
              새 조문 {formatArticle(article)} ({effectiveFrom} 시행)
            </div>
            <div className='whitespace-pre-wrap'>
              {currentText ?? '이 시행본에는 같은 번호의 조문이 없습니다'}
            </div>
          </div>
        </div>
      ))}
      {sourceUrl && (
        <Typography.Link href={sourceUrl} target='_blank' rel='noreferrer'>
          새 조문 원문 보기
        </Typography.Link>
      )}
    </div>
  )
}

export default ProvisionRevisionNotice
