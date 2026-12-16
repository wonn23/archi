import type {LandCharacteristic} from '@archi/types'
import {Descriptions} from 'antd'
import type {FunctionComponent} from 'react'
import {characteristicItems} from '@/land/landFormat'

interface LandCharacteristicPanelProps {
  data: LandCharacteristic
}

const LandCharacteristicPanel: FunctionComponent<LandCharacteristicPanelProps> = ({data}) => (
  <Descriptions
    bordered
    size='small'
    column={{xs: 1, md: 2}}
    items={characteristicItems(data).map(({key, label, value}) => ({key, label, children: value}))}
  />
)

export default LandCharacteristicPanel
