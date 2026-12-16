import {SearchOutlined} from '@ant-design/icons'
import {Button, Input, Space} from 'antd'
import {FunctionComponent} from 'react'

interface LandUseActivityInputProps {
  value?: string
  onChange: (landUseName: string) => void
  onSearch: () => void
}

const LandUseActivityInput: FunctionComponent<LandUseActivityInputProps> = ({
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
        용도 검색
      </Button>
    </Space.Compact>
  )
}

export default LandUseActivityInput
