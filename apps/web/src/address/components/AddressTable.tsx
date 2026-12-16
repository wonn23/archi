import {Address, JusoSearchItem} from '@archi/types'
import {Card, Empty, GetProp, Table, TableProps, Tag} from 'antd'
import clsx from 'clsx'
import {FunctionComponent} from 'react'

interface AddressTableProps {
  data: JusoSearchItem[]
  loading: boolean
  pagination?: TablePaginationConfig
  onPageChange: (current: number, pageSize: number) => void
  onSelect: (address: Address) => void
}

type TablePaginationConfig = Exclude<GetProp<TableProps, 'pagination'>, boolean>

const AddressTable: FunctionComponent<AddressTableProps> = ({
  data,
  loading,
  pagination,
  onPageChange,
  onSelect,
}) => {
  const {current = 1, pageSize = 10} = pagination ?? {}

  const columns: TableProps<JusoSearchItem>['columns'] = [
    {
      title: 'No',
      key: 'No',
      width: 80,
      align: 'center',
      // 앞 페이지에서 지나간 건수를 더해 페이지가 바뀌어도 번호가 이어지게 한다.
      render: (_, __, index) => (
        <span className='text-gray-500'>
          {(current - 1) * pageSize + index + 1}
        </span>
      ),
    },
    {
      title: '주소',
      key: 'address',
      render: (_, record) => (
        <div className='flex flex-col gap-1.5'>
          <div className='flex items-center gap-2'>
            <Tag color='blue' className='m-0'>
              도로명
            </Tag>
            <span className='font-medium text-gray-900'>{record.roadAddr}</span>
          </div>
          <div className='flex items-center gap-2'>
            <Tag className='m-0'>지번</Tag>
            <span className='text-sm text-gray-500'>{record.jibunAddr}</span>
          </div>
        </div>
      ),
    },
    {
      title: '우편번호',
      dataIndex: 'zipNo',
      key: 'zipNo',
      width: 110,
      align: 'center',
    },
  ]

  return (
    <Card title='검색 결과'>
      <Table<JusoSearchItem>
        bordered
        columns={columns}
        dataSource={data}
        rowKey='bdMgtSn'
        loading={loading}
        locale={{emptyText: <Empty description='검색 결과가 없습니다' />}}
        pagination={{
          ...pagination,
          onChange: onPageChange,
        }}
        rowClassName={() => clsx(`cursor-pointer hover:underline`)}
        onRow={(record) => ({
          onClick: () => {
            const {bdMgtSn, roadAddr, jibunAddr, pnu, zipNo, bdNm} = record
            onSelect({
              id: bdMgtSn,
              roadAddress: roadAddr,
              jibunAddress: jibunAddr,
              zipCode: zipNo,
              buildingName: bdNm ?? '',
              pnu,
            })
          },
        })}
      />
    </Card>
  )
}

export default AddressTable
