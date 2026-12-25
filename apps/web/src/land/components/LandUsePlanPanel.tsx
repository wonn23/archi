import type {LandUsePlan} from '@archi/types'
import {Grid, Table, type TableColumnsType, Tag} from 'antd'
import type {FunctionComponent} from 'react'
import {orDash, uniq} from '@/land/landFormat'

interface LandUsePlanPanelProps {
  data: LandUsePlan[]
}

const CONFLICT_COLOR: Record<LandUsePlan['cnflcAt'], string> = {
  '1': 'blue', // 포함
  '2': 'orange', // 저촉
  '3': 'default', // 접합
}

const planDate = (date?: string) => orDash(date?.trim())

const LandUsePlanPanel: FunctionComponent<LandUsePlanPanelProps> = ({data}) => {
  const {xs} = Grid.useBreakpoint()
  // 주소마다 기준일이 다를 수 있고, 날짜가 없는 행에 다른 행의 기준일을 적용하지 않는다.
  const dates = uniq(data.map(({lastUpdtDt}) => planDate(lastUpdtDt)))
  const perRow = dates.length > 1
  const columns: TableColumnsType<LandUsePlan> = [
    {
      title: '저촉여부',
      dataIndex: 'cnflcAtNm',
      width: 80,
      render: (name: string, {cnflcAt}) => (
        <Tag color={CONFLICT_COLOR[cnflcAt]} className='body-copy'>
          {name}
        </Tag>
      ),
    },
    {
      title: '용도지역지구명',
      dataIndex: 'prposAreaDstrcCodeNm',
      render: (name: string, {registDt, lastUpdtDt}) => (
        <>
          <span className='break-keep'>{name}</span>
          {xs && (
            <div className='caption secondary mt-1'>
              <div>등록일자 {planDate(registDt)}</div>
              {perRow && <div>데이터 기준일 {planDate(lastUpdtDt)}</div>}
            </div>
          )}
        </>
      ),
    },
    {
      title: '등록일자',
      dataIndex: 'registDt',
      hidden: xs,
      width: 116,
      render: planDate,
    },
    {
      title: '데이터 기준일',
      dataIndex: 'lastUpdtDt',
      hidden: xs || !perRow,
      width: 116,
      render: planDate,
    },
  ]

  return (
    <div className='flex min-w-0 flex-col gap-2'>
      {dates.length === 1 && (
        <div className='secondary flex justify-end gap-2'>
          데이터 기준일 <span className='strong body-copy'>{dates[0]}</span>
        </div>
      )}
      <Table<LandUsePlan>
        size='small'
        pagination={false}
        rowKey={({prposAreaDstrcCode, cnflcAt, manageNo}) =>
          `${prposAreaDstrcCode}-${cnflcAt}-${manageNo}`
        }
        dataSource={data}
        columns={columns}
      />
    </div>
  )
}

export default LandUsePlanPanel
