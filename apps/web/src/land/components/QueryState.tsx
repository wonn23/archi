import type {UseQueryResult} from '@tanstack/react-query'
import {Alert, Button, Empty, Spin} from 'antd'
import {type ReactNode, useRef} from 'react'

interface QueryStateProps<T> {
  query: UseQueryResult<T>
  title?: string
  /** 조회 전에 앞선 조회를 기다리는 중이면 그 사유. */
  waiting?: string
  isEmpty?: (data: T) => boolean
  children: (data: T) => ReactNode
}

/** 조회 상태(대기·로딩·오류·빈 결과)를 보여 주고, 데이터가 있으면 children으로 그린다. */
export const QueryState = <T,>({
  query,
  title,
  waiting,
  isEmpty,
  children,
}: QueryStateProps<T>) => {
  const result = useRef<HTMLDivElement>(null)
  const content = () => {
    if (query.isError)
      return (
        <Alert
          type='error'
          showIcon
          title={title ? `${title} 조회 실패` : '조회 실패'}
          description={
            <div className='flex flex-col items-start gap-2'>
              {query.error.message}
              <Button
                aria-label={title ? `${title} 다시 조회` : undefined}
                className='max-[841px]:min-h-11'
                loading={query.isFetching}
                onClick={() => {
                  // 재조회 버튼이 사라져도 같은 자료에서 키보드 탐색을 이어 간다.
                  result.current?.focus({preventScroll: true})
                  void query.refetch()
                }}
              >
                다시 조회
              </Button>
            </div>
          }
        />
      )
    if (query.isLoading) return <Spin />
    if (!query.data) return <Empty description={waiting ?? '조회 전입니다'} />
    if (isEmpty?.(query.data))
      return <Empty description='조회 결과가 없습니다' />
    return children(query.data)
  }
  return (
    <div
      ref={result}
      role='group'
      aria-label={title}
      tabIndex={-1}
      className='query-result min-w-0'
    >
      {content()}
    </div>
  )
}
