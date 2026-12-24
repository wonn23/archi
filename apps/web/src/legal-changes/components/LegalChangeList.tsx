import LegalChangeBody from '@/legal-changes/components/LegalChangeBody'
import LegalChangeTitle from '@/legal-changes/components/LegalChangeTitle'
import type {LegalChange} from '@archi/types'
import {Card, Collapse, Empty} from 'antd'
import {partition} from 'lodash'
import type {FunctionComponent} from 'react'

interface LegalChangeListProps {
  changes: LegalChange[]
}

/** 재확인할 규칙이 있는 개정은 펼쳐서 먼저 보여 주고, 나머지는 접어 둔다. */
const LegalChangeList: FunctionComponent<LegalChangeListProps> = ({
  changes,
}) => {
  if (changes.length === 0) return <Empty description='찾은 개정이 없습니다' />
  const [reviews, others] = partition(
    changes,
    ({rules, unlinkedRuleCount}) => rules.length > 0 || unlinkedRuleCount > 0,
  )
  return (
    <div className='flex flex-col gap-6'>
      <section className='flex flex-col gap-3'>
        <h2 className='text-base font-semibold'>
          재확인이 필요한 개정 {reviews.length}건
        </h2>
        {reviews.length === 0 && (
          <div className='text-sm text-gray-500'>
            지금 규칙의 근거 조문을 바꾼 개정이 없습니다.
          </div>
        )}
        {reviews.map((change) => (
          <Card
            key={change.id}
            size='small'
            title={<LegalChangeTitle change={change} />}
          >
            <LegalChangeBody change={change} />
          </Card>
        ))}
      </section>
      {others.length > 0 && (
        <section className='flex flex-col gap-3'>
          <h2 className='text-base font-semibold'>
            규칙과 관계없는 개정 {others.length}건
          </h2>
          <Collapse
            items={others.map((change) => ({
              key: change.id,
              label: <LegalChangeTitle change={change} />,
              children: <LegalChangeBody change={change} />,
            }))}
          />
        </section>
      )}
    </div>
  )
}

export default LegalChangeList
