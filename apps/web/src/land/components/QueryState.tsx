import type {UseQueryResult} from '@tanstack/react-query'
import {Alert, Empty, Spin, Tag} from 'antd'
import type {FunctionComponent, ReactNode} from 'react'

interface QueryStateProps<T> {
  query: UseQueryResult<T>
  /** 조회 전에 앞선 조회를 기다리는 중이면 그 사유. */
  waiting?: string
  isEmpty?: (data: T) => boolean
  children: (data: T) => ReactNode
}

/** 조회 상태(대기·로딩·오류·빈 결과)를 보여 주고, 데이터가 있으면 children으로 그린다. */
export const QueryState = <T,>({
  query,
  waiting,
  isEmpty,
  children,
}: QueryStateProps<T>) => {
  if (query.isError)
    return <Alert type='error' showIcon title={query.error.message} />
  if (query.isLoading) return <Spin />
  if (!query.data) return <Empty description={waiting ?? '조회 전입니다'} />
  if (isEmpty?.(query.data)) return <Empty description='조회 결과가 없습니다' />
  return <>{children(query.data)}</>
}

interface QueryStatusTagProps {
  query: UseQueryResult<unknown>
  /** 성공 시 태그에 적을 건수. 없으면 '완료'로 적는다. */
  count?: number
  /** 조회하려면 더 넣어야 하는 입력값 이름 */
  missing?: string[]
}

/** Collapse 머리글 오른쪽에 붙이는 조회 상태 표시. */
export const QueryStatusTag: FunctionComponent<QueryStatusTagProps> = ({
  query,
  count,
  missing = [],
}) => {
  if (query.isError) return <Tag color='error'>오류</Tag>
  if (query.isLoading) return <Spin size='small' />
  if (!query.data) {
    return missing.length > 0 ? (
      <Tag color='warning' className='whitespace-normal'>
        입력 필요: {missing.join(', ')}
      </Tag>
    ) : (
      <Tag>대기</Tag>
    )
  }
  return (
    <Tag color='success'>{count === undefined ? '완료' : `${count}건`}</Tag>
  )
}
