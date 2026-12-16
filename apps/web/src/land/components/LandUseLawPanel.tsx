import type {LandUseLaw} from '@archi/types'
import {Table} from 'antd'
import type {FunctionComponent} from 'react'
import LawText from './LawText'

interface LandUseLawPanelProps {
  data: LandUseLaw[]
}

// 표기 순서(0 조, 1 항, 2 호, 3 목)만큼 들여 쓴다.
const LEVEL_INDENT: Record<string, string> = {
  '0': '',
  '1': 'pl-4',
  '2': 'pl-8',
  '3': 'pl-12',
}

const LandUseLawPanel: FunctionComponent<LandUseLawPanelProps> = ({data}) => (
  <Table<LandUseLaw>
    size='small'
    tableLayout='fixed'
    pagination={{
      pageSize: 20,
      showSizeChanger: false,
      placement: ['bottomCenter'],
    }}
    rowKey={(law, index) => `${law.ucode}-${law.lawFullCd}-${index}`}
    dataSource={data}
    columns={[
      {
        title: '지역지구',
        dataIndex: 'uname',
        width: 180,
        render: (name: string, law) => `${name} (${law.ucode})`,
      },
      {
        title: '법령 내용',
        dataIndex: 'lawContents',
        render: (contents: string, law) => (
          <LawText text={contents} className={LEVEL_INDENT[law.lawLevel]} />
        ),
      },
    ]}
  />
)

export default LandUseLawPanel
