import {JusoSearchItem} from '@archi/types'
import {GetProp, Table, TableProps} from 'antd'
import {FunctionComponent} from 'react'

interface AddressTableProps {
  data: JusoSearchItem[]
  pagination?: TablePaginationConfig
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
  pagination,
}) => {
  return (
    <Table<JusoSearchItem>
      columns={columns}
      dataSource={data}
      pagination={pagination}
    />
  )
}

export default AddressTable
