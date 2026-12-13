import {PlusOutlined} from '@ant-design/icons'
import {Button, Flex, Input} from 'antd'
import {FunctionComponent} from 'react'

interface AddressSearchProps {
  onClick: () => void
}

const AddressSearch: FunctionComponent<AddressSearchProps> = ({onClick}) => {
  return (
    <Flex gap={8} align='center'>
      <Input placeholder='도로명 또는 지번' />
      <Button onClick={onClick} icon={<PlusOutlined />} />
    </Flex>
  )
}

export default AddressSearch
