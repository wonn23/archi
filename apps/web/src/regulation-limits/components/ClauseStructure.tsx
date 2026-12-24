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
  <ul className='!m-0 list-disc space-y-1 pl-5'>
    {nodes.map((node, index) => (
      <li key={index}>
        {node.text}
        {node.children && <Nodes nodes={node.children} />}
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

  if (parts.length === 0) return null

  return (
    <div className='space-y-2'>
      <div className='flex flex-wrap gap-x-10 gap-y-3'>
        {parts.map(({key, title, nodes}) => (
          <div key={key} className='min-w-60'>
            <div className='font-semibold'>{title}</div>
            <Nodes nodes={nodes} />
          </div>
        ))}
      </div>
      <details className='text-xs text-gray-500'>
        <summary className='cursor-pointer'>원본 JSON 보기</summary>
        <pre className='whitespace-pre-wrap'>
          {JSON.stringify(
            {
              scope: clause.scope,
              condition: clause.condition,
              effect: clause.effect,
            },
            null,
            2,
          )}
        </pre>
      </details>
    </div>
  )
}

export default ClauseStructure
