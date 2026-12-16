import {JusoSearchItem} from '@archi/types'
import {GetProp, Table, TableProps} from 'antd'
import {FunctionComponent} from 'react'

interface AddressTableProps {
  data: JusoSearchItem[]
  loading: boolean
  pagination?: TablePaginationConfig
  onPageChange: (current: number, pageSize: number) => void
}

type TablePaginationConfig = Exclude<GetProp<TableProps, 'pagination'>, boolean>

const columns = [
  {
    title: 'No',
    dataIndex: '',
    key: 'number',
    render: (_: any, __: any, index: number) => index + 1,
  },
  {
    title: '도로명 주소',
    dataIndex: '',
    key: 'address',
    render: (_: any, record: JusoSearchItem) => (
      <div>
        도로명 주소: <p>{record.roadAddr}</p>
        지번 주소: <p>{record.jibunAddr}</p>
      </div>
    ),
  },
  {
    title: '우편번호',
    dataIndex: 'zipNo',
    key: 'zipNo',
  },
]

const AddressTable: FunctionComponent<AddressTableProps> = ({
  data,
  loading,
  pagination,
  onPageChange,
}) => {
  return (
    <Table<JusoSearchItem>
      columns={columns}
      dataSource={data}
      rowKey='bdMgtSn'
      loading={loading}
      pagination={{
        ...pagination,
        onChange: onPageChange,
      }}
    />
  )
}

export default AddressTable
