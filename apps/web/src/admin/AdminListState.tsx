import type {UseQueryResult} from '@tanstack/react-query'
import {Button, Empty, Spin} from 'antd'
import type {ReactNode} from 'react'
import ArchiAlert from '@/components/ArchiAlert'

interface AdminListStateProps<T> {
  title: string
  itemName: '규칙' | '조문' | '기준' | '개정'
  query: UseQueryResult<T>
  children: (data: T) => ReactNode
}

/** 갱신이 실패해도 이전 목록과 선택한 검색 조건을 유지한다. */
const AdminListState = <T,>({
  title,
  itemName,
  query,
  children,
}: AdminListStateProps<T>) => {
  const {data, isError, isFetching, isPaused, refetch} = query
  if (!data && !isError) {
    return (
      <div role='status' className='secondary flex items-center gap-2'>
        {!isPaused && <Spin size='small' />}
        {isPaused ? '연결 대기 중' : `${itemName} 목록을 불러오는 중입니다.`}
      </div>
    )
  }
  return (
    <>
      {isError && (
        <ArchiAlert
          type='error'
          title={`${title} 조회 실패`}
          description={
            data
              ? `최신 ${itemName}을 불러오지 못해 이전 목록을 표시합니다.`
              : `${itemName} 목록과 근거를 불러오지 못했습니다.`
          }
          action={
            <Button loading={isFetching} onClick={() => void refetch()}>
              다시 조회
            </Button>
          }
        />
      )}
      {data &&
        (Array.isArray(data) && !data.length ? (
          <Empty description={`등록된 ${itemName}이 없습니다.`} />
        ) : (
          children(data)
        ))}
    </>
  )
}
export default AdminListState
