import {SearchOutlined} from '@ant-design/icons'
import {Button, Input, Space} from 'antd'
import {FunctionComponent} from 'react'

interface AddressSearchProps {
  /** 고른 주소. 없으면 안내 문구를 보여 준다. */
  value?: string
  onChange: (keyword: string) => void
  onSearch: () => void
}

/** 주소 검색 팝업을 여는 입력칸. 직접 입력하지 않고, 칸이나 버튼을 누르면 팝업이 열린다. */
const AddressSearch: FunctionComponent<AddressSearchProps> = ({
  value,
  onChange,
  onSearch,
}) => {
  return (
    <Space.Compact block size='large'>
      <Input
        value={value}
        prefix={<SearchOutlined />}
        placeholder='도로명 또는 지번으로 대지를 검색하세요'
        onChange={(e) => onChange(e.target.value)}
        onPressEnter={onSearch}
      />
      <Button type='primary' onClick={onSearch}>
        주소 검색
      </Button>
    </Space.Compact>
  )
}

export default AddressSearch
