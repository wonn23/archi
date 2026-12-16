import {SearchOutlined} from '@ant-design/icons'
import {AutoComplete, AutoCompleteProps, Button, Input, Space} from 'antd'
import {FunctionComponent} from 'react'

interface AddressSearchProps {
  /** 고른 주소. 없으면 안내 문구를 보여 준다. */
  value?: string
  onChange: (keyword: string) => void
  onSearch: () => void
  recentKeywords: string[]
}

/** 주소 검색 팝업을 여는 입력칸. 직접 입력하지 않고, 칸이나 버튼을 누르면 팝업이 열린다. */
const AddressSearch: FunctionComponent<AddressSearchProps> = ({
  value,
  onChange,
  onSearch,
  recentKeywords,
}) => {
  const options: AutoCompleteProps['options'] = recentKeywords.map(
    (keyword) => ({
      value: keyword,
    }),
  )
  return (
    <Space.Compact block size='large'>
      <AutoComplete options={options} className='w-full'>
        <Input
          value={value}
          prefix={<SearchOutlined />}
          placeholder='도로명 또는 지번으로 대지를 검색하세요'
          onChange={(e) => onChange(e.target.value)}
          onPressEnter={onSearch}
        />
      </AutoComplete>
      <Button type='primary' onClick={onSearch}>
        주소 검색
      </Button>
    </Space.Compact>
  )
}

export default AddressSearch
