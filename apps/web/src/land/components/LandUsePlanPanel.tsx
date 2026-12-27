import type {LandUsePlan} from '@archi/types'
import {Table, type TableColumnsType, Tag} from 'antd'
import type {FunctionComponent} from 'react'
import {uniq} from '@/land/landFormat'
import {
  groupLandUsePlans,
  type LandUsePlanGroup,
} from '@/land/landUsePlanGroups'

interface LandUsePlanPanelProps {
  data: LandUsePlan[]
}

const CONFLICT_COLOR: Record<LandUsePlan['cnflcAt'], string> = {
  '1': 'blue', // 포함
  '2': 'orange', // 저촉
  '3': 'default', // 접합
}

const ConflictTag = ({
  cnflcAt,
  cnflcAtNm,
}: Pick<LandUsePlan, 'cnflcAt' | 'cnflcAtNm'>) => (
  <Tag color={CONFLICT_COLOR[cnflcAt]} className='body-copy m-0'>
    {cnflcAtNm}
  </Tag>
)

const COLUMNS: TableColumnsType<LandUsePlanGroup> = [
  {
    title: '저촉여부',
    dataIndex: 'conflicts',
    width: 120,
    render: (conflicts: LandUsePlanGroup['conflicts']) => (
      <div className='flex flex-wrap gap-1'>
        {conflicts.map(({cnflcAt, cnflcAtNm}) => (
          <ConflictTag key={cnflcAt} cnflcAt={cnflcAt} cnflcAtNm={cnflcAtNm} />
        ))}
      </div>
    ),
  },
  {
    title: '용도지역지구명',
    dataIndex: 'name',
    render: (name: string) => <span className='break-keep'>{name}</span>,
  },
]

const LandUsePlanPanel: FunctionComponent<LandUsePlanPanelProps> = ({data}) => {
  // 기준일이 항목마다 다르거나 빠질 수 있어, 한 날짜로 대표하지 않고 모두 적는다.
  const dates = uniq(
    data.map(({lastUpdtDt}) => lastUpdtDt?.trim() || '일부 확인 필요'),
  )

  return (
    <div className='flex min-w-0 flex-col gap-2'>
      <div className='secondary flex flex-wrap justify-end gap-x-2'>
        데이터 기준일{' '}
        <span className='strong body-copy'>{dates.join(', ')}</span>
      </div>
      <Table<LandUsePlanGroup>
        size='small'
        pagination={false}
        rowKey='name'
        dataSource={groupLandUsePlans(data)}
        columns={COLUMNS}
      />
    </div>
  )
}

export default LandUsePlanPanel
