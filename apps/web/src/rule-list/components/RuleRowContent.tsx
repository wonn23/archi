import {ExclamationCircleOutlined} from '@ant-design/icons'
import type {RuleRow} from '@archi/types'
import {targetLines} from '@/rule-list/targetLines'

export const RevisionChip = () => (
  <span
    className='review-chip inline-flex items-center gap-1 px-2 py-0.5'
    data-tone='warning'
  >
    <ExclamationCircleOutlined aria-hidden='true' />
    조문 변경
  </span>
)

/** 규칙으로 옮긴 대상과 값. 원문과 나란히 대조할 때 쓴다. */
export const RuleRowContent = ({
  row,
  compactLimit,
}: {
  row: RuleRow
  compactLimit?: boolean
}) => {
  const {values, notes, uses, excludedUses, excludedZones, conditions} = row
  const simple =
    compactLimit &&
    !uses.length &&
    !excludedUses.length &&
    !excludedZones.length &&
    !conditions.length &&
    !notes.length &&
    values.length === 1
  if (simple) return <strong className='accent'>{values[0]}</strong>
  return (
    <dl className='review-body m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 p-3 min-[841px]:p-4'>
      {targetLines(row).map(({label, text}) => (
        <div key={label} className='contents'>
          <dt className='secondary'>{label}</dt>
          <dd className='m-0 whitespace-pre-line'>{text}</dd>
        </div>
      ))}
      <dt className='secondary'>기준</dt>
      <dd className='m-0'>
        {values.map((value, index) => (
          <div key={value} className={index === 0 ? 'strong' : ''}>
            {value}
          </div>
        ))}
      </dd>
      {notes.length > 0 && (
        <>
          <dt className='secondary'>비고</dt>
          <dd className='m-0'>
            {notes.map((note) => (
              <div key={note}>{note}</div>
            ))}
          </dd>
        </>
      )}
    </dl>
  )
}
