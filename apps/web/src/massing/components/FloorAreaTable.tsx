import {Table} from 'antd'
import type {Dials, Massing} from '@/massing/dials'
import {areaText} from '@/massing/format'

interface FloorAreaTableProps {
  massing: Massing
  dials: Dials
}

interface FloorRow {
  key: string
  name: string
  area: number | null
  total: number | null
}

/** 면적이 같은 상부층은 한 줄로 묶는다. */
const FloorAreaTable = ({massing, dials}: FloorAreaTableProps) => {
  const {floors, undergroundParking, undergroundOther, groundParking} = dials
  const {firstFloorArea, upperFloorArea, deductedParking} = massing
  const uppers = floors - 1
  const rows: FloorRow[] = [
    ...(uppers > 0
      ? [
          {
            key: 'upper',
            name: uppers === 1 ? '2층' : `2~${floors}층(${uppers}개 층)`,
            area: upperFloorArea,
            total: upperFloorArea * uppers,
          },
        ]
      : []),
    {key: 'first', name: '1층', area: firstFloorArea, total: firstFloorArea},
    {
      key: 'parking',
      name: '지하 주차',
      area: null,
      total: undergroundParking,
    },
    {key: 'other', name: '지하 주차 외', area: null, total: undergroundOther},
    {
      key: 'deducted',
      name: '용적률에서 뺀 지상 주차',
      area: null,
      total: groundParking === null ? null : deductedParking,
    },
  ]
  return (
    <Table<FloorRow>
      size='small'
      pagination={false}
      dataSource={rows}
      columns={[
        {title: '층', dataIndex: 'name'},
        {
          title: '한 층 면적',
          dataIndex: 'area',
          align: 'right',
          render: (value: number | null) =>
            value === null ? '—' : areaText(value),
        },
        {
          title: '합계',
          dataIndex: 'total',
          align: 'right',
          render: (value: number | null) =>
            value === null ? '미입력' : areaText(value),
        },
      ]}
    />
  )
}

export default FloorAreaTable
