import {Select} from 'antd'
import {type FunctionComponent, useEffect, useState} from 'react'
import {useLandUseActivitiesQuery} from '@/land/land.queries'

interface LandUseActivitySelectProps {
  value: string
  onChange: (landUseNm: string) => void
}

// 글자를 칠 때마다 공공데이터포털을 부르지 않도록 입력이 멈춘 뒤 검색한다.
const SEARCH_DELAY_MS = 300

/** 행위제한정보 조회에 넘길 토지이용행위명을 고른다. 행위명은 정확히 같아야 결과가 와서 검색 결과 중에서만 고르게 한다. */
const LandUseActivitySelect: FunctionComponent<LandUseActivitySelectProps> = ({
  value,
  onChange,
}) => {
  const [input, setInput] = useState('')
  const [keyword, setKeyword] = useState(value)
  const activities = useLandUseActivitiesQuery(keyword)

  useEffect(() => {
    if (!input) return
    const timer = window.setTimeout(() => setKeyword(input), SEARCH_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [input])

  return (
    <Select
      className='w-full max-w-sm'
      showSearch={{filterOption: false, onSearch: setInput}}
      value={value}
      onChange={onChange}
      loading={activities.isFetching}
      notFoundContent={
        activities.isFetching ? '검색 중' : '찾은 행위가 없습니다'
      }
      options={activities.data?.map((activity) => ({
        value: activity.lunNm,
        label: activity.lunNm,
      }))}
      placeholder='토지이용행위명 검색(예: 주택)'
    />
  )
}

export default LandUseActivitySelect
