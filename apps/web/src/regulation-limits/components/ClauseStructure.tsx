import type {BuildingOrdinanceClauseRow} from '@archi/types'
import type {FunctionComponent} from 'react'
import {
  describeClauseValue,
  type DescribedNode,
} from '@/regulation-limits/clauseDescribe'

interface ClauseStructureProps {
  clause: BuildingOrdinanceClauseRow
}

const PARTS = [
  ['scope', '적용 대상'],
  ['condition', '조건'],
  ['effect', '효과'],
] as const

const Nodes: FunctionComponent<{nodes: DescribedNode[]}> = ({nodes}) => (
  <ul className='m-0 list-disc space-y-1 pl-5'>
    {nodes.map(({text, children}, index) => (
      <li key={index}>
        {text}
        {children && <Nodes nodes={children} />}
      </li>
    ))}
  </ul>
)

// 구조화 값은 사람이 읽는 문장으로 보여 주고, 검증할 때 쓸 원본 JSON은 접어 둔다.
const ClauseStructure: FunctionComponent<ClauseStructureProps> = ({clause}) => {
  const parts = PARTS.map(([key, title]) => ({
    key,
    title,
    nodes: describeClauseValue(key, clause[key]),
  })).filter(({nodes}) => nodes.length > 0)

  const {scope, condition, effect} = clause
  if (parts.length === 0) {
    return (
      <div className='review-body secondary p-3 min-[841px]:p-4'>
        구조화된 값이 없습니다. 근거 조문을 직접 확인하세요.
      </div>
    )
  }

  return (
    <section
      className='review-body min-w-0 p-3 min-[841px]:p-4'
      aria-label='조문 구조'
    >
      <dl className='m-0 flex flex-col gap-3'>
        {parts.map(({key, title, nodes}) => (
          <div
            key={key}
            className='grid grid-cols-1 gap-1 min-[481px]:grid-cols-[68px_minmax(0,1fr)]'
          >
            <dt className='strong'>{title}</dt>
            <dd className='m-0'>
              <Nodes nodes={nodes} />
            </dd>
          </div>
        ))}
      </dl>
      <details className='mt-3'>
        <summary className='accent strong w-fit cursor-pointer py-1 max-[841px]:py-3'>
          원본 JSON 보기
        </summary>
        <pre className='surface caption secondary m-0 mt-1 whitespace-pre-wrap p-3'>
          {JSON.stringify({scope, condition, effect}, null, 2)}
        </pre>
      </details>
    </section>
  )
}

export default ClauseStructure
