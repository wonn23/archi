import type {LegalChangeDecisionResult, LegalChangeRule} from '@archi/types'
import {App, Button, Input, Modal, Radio} from 'antd'
import {useState} from 'react'
import ReviewerInput from '@/admin/ReviewerInput'
import {useReviewerStore} from '@/admin/reviewer.store'
import ArchiAlert from '@/components/ArchiAlert'
import {useDecideLegalChangeMutation} from '@/legal-changes/legalChanges.queries'
import {ruleSetLabel} from '@/rule-sets/ruleSetFilters'

const OPTIONS: {
  value: LegalChangeDecisionResult
  description: string
}[] = [
  {
    value: '영향없음',
    description:
      '개정된 조문을 봐도 규칙의 값이 그대로입니다. 규칙을 계속 씁니다.',
  },
  {
    value: '교체함',
    description:
      '새 규칙 묶음을 만들었습니다. 개정 시행일부터 이 묶음을 쓰지 않습니다.',
  },
]

interface RuleDecisionButtonProps {
  changeId: string
  rule: LegalChangeRule
}

/** 재확인할 규칙 묶음 하나의 처리 결과를 고른다. */
const RuleDecisionButton = ({changeId, rule}: RuleDecisionButtonProps) => {
  const {ruleSetId, jurisdiction, type} = rule
  const {message} = App.useApp()
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<LegalChangeDecisionResult | null>(null)
  const [note, setNote] = useState('')
  const reviewer = useReviewerStore(({name}) => name.trim())
  const {mutate, isPending, error, reset} = useDecideLegalChangeMutation(
    changeId,
    ruleSetId,
  )
  const name = `${jurisdiction} ${ruleSetLabel(type)}`
  const close = () => {
    setOpen(false)
    setStatus(null)
    setNote('')
    reset()
  }
  const handleOk = () => {
    if (!status) return
    mutate(
      {status, doneBy: reviewer, note},
      {
        onSuccess: () => {
          close()
          void message.success(`${name} 규칙을 처리했습니다.`)
        },
      },
    )
  }
  return (
    <>
      <Button
        className='max-[841px]:min-h-11'
        aria-label={`${name} 처리`}
        aria-haspopup='dialog'
        onClick={() => setOpen(true)}
      >
        처리
      </Button>
      <Modal
        title={`${name} 재확인`}
        open={open}
        okText='처리'
        okButtonProps={{disabled: !status || !reviewer}}
        confirmLoading={isPending}
        onOk={handleOk}
        onCancel={close}
        destroyOnHidden
      >
        <div className='flex flex-col gap-4 py-2'>
          <Radio.Group
            aria-label='처리 결과'
            className='flex flex-col gap-3'
            value={status}
            onChange={({target}) => {
              setStatus(target.value as LegalChangeDecisionResult)
              reset()
            }}
          >
            {OPTIONS.map(({value, description}) => (
              <Radio key={value} value={value}>
                <span className='strong'>
                  {value === '영향없음' ? '영향 없음' : '교체함'}
                </span>
                <span className='secondary block'>{description}</span>
              </Radio>
            ))}
          </Radio.Group>
          <ReviewerInput id={`reviewer-${changeId}-${ruleSetId}`} />
          <div className='flex flex-col gap-1.5'>
            <label
              className='secondary strong'
              htmlFor={`note-${changeId}-${ruleSetId}`}
            >
              메모 (선택)
            </label>
            <Input.TextArea
              id={`note-${changeId}-${ruleSetId}`}
              rows={2}
              maxLength={500}
              value={note}
              onChange={({target}) => setNote(target.value)}
            />
          </div>
          {error && (
            <ArchiAlert
              type='error'
              title='처리하지 못했습니다'
              description={error.message}
            />
          )}
        </div>
      </Modal>
    </>
  )
}

export default RuleDecisionButton
