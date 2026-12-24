import type {LandUsePlan} from '@archi/types'
import {Table, Tag} from 'antd'
import type {FunctionComponent} from 'react'

interface LandUsePlanPanelProps {
  data: LandUsePlan[]
}

const CONFLICT_COLOR: Record<LandUsePlan['cnflcAt'], string> = {
  '1': 'blue', // 포함
  '2': 'orange', // 저촉
  '3': 'default', // 접합
}

const LandUsePlanPanel: FunctionComponent<LandUsePlanPanelProps> = ({data}) => (
  <Table<LandUsePlan>
    scroll={{x: 760}}
    size='small'
    pagination={false}
    rowKey={(plan) =>
      `${plan.prposAreaDstrcCode}-${plan.cnflcAt}-${plan.manageNo}`
    }
    dataSource={data}
    columns={[
      {
        title: '저촉여부',
        dataIndex: 'cnflcAtNm',
        render: (name: string, plan) => (
          <Tag color={CONFLICT_COLOR[plan.cnflcAt]}>{name}</Tag>
        ),
      },
      {title: '용도지역지구명', dataIndex: 'prposAreaDstrcCodeNm'},
      {title: '코드', dataIndex: 'prposAreaDstrcCode'},
      {title: '도면번호', dataIndex: 'manageNo'},
      {title: '등록일자', dataIndex: 'registDt'},
      {title: '데이터기준일자', dataIndex: 'lastUpdtDt'},
    ]}
  />
)

export default LandUsePlanPanel
