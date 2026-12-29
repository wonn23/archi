import type {LegalChangeHandledRule} from '@archi/types'
import {App, Button} from 'antd'
import ArchiAlert from '@/components/ArchiAlert'
import {useDecideLegalChangeMutation} from '@/legal-changes/legalChanges.queries'
import {toSeoulDateTime} from '@/legal-changes/legalCheckStatus'
import {ruleSetLabel} from '@/rule-sets/ruleSetFilters'
import ChangeChip from './ChangeChip'

interface HandledRuleProps {
  changeId: string
  rule: LegalChangeHandledRule
}

const HandledRule = ({changeId, rule}: HandledRuleProps) => {
  const {ruleSetId, jurisdiction, type, status, doneBy, doneAt, note} = rule
  const {message} = App.useApp()
  const {mutate, isPending, error} = useDecideLegalChangeMutation(
    changeId,
    ruleSetId,
  )
  const name = `${jurisdiction} ${ruleSetLabel(type)}`
  return (
    <li className='separated flex min-w-0 flex-col gap-2 py-3 first:pt-0'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <div className='flex min-w-0 flex-col gap-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <span className='strong'>{name}</span>
            <ChangeChip tone='info'>
              {status === '영향없음' ? '영향 없음' : status}
            </ChangeChip>
          </div>
          <span className='secondary caption'>
            {doneBy} · {toSeoulDateTime(doneAt)}
          </span>
          {note && <span className='whitespace-pre-wrap'>{note}</span>}
        </div>
        <Button
          className='max-[841px]:min-h-11'
          aria-label={`${name} 처리 되돌리기`}
          loading={isPending}
          onClick={() =>
            mutate(
              {status: '대기', doneBy},
              {
                onSuccess: () =>
                  message.success(`${name} 규칙을 다시 대기로 바꿨습니다.`),
              },
            )
          }
        >
          되돌리기
        </Button>
      </div>
      {error && (
        <ArchiAlert
          type='error'
          title='되돌리지 못했습니다'
          description={error.message}
        />
      )}
    </li>
  )
}

/** 사람이 이미 처리한 규칙 묶음. 잘못 처리했으면 되돌린다. */
const HandledRules = ({
  changeId,
  rules,
}: {
  changeId: string
  rules: LegalChangeHandledRule[]
}) => (
  <section className='min-w-0'>
    <h4 className='strong m-0 mb-2'>처리한 규칙 묶음</h4>
    <ul className='m-0 list-none p-0'>
      {rules.map((rule) => (
        <HandledRule key={rule.ruleSetId} changeId={changeId} rule={rule} />
      ))}
    </ul>
  </section>
)

export default HandledRules
