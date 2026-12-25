import type {LandCharacteristic} from '@archi/types'
import {Descriptions} from 'antd'
import type {FunctionComponent} from 'react'
import {
  characteristicItems,
  characteristicZoneText,
  orDash,
} from '@/land/landFormat'

interface LandCharacteristicPanelProps {
  data: LandCharacteristic
}

// Excel에는 식별 정보와 용도지역 두 항목을 원자료 그대로 유지한다.
const hiddenKeys = new Set(['pnu', 'ladSn', 'ldCode', 'mnnmSlno', 'prposArea2'])

const LandCharacteristicPanel: FunctionComponent<
  LandCharacteristicPanelProps
> = ({data}) => (
  <Descriptions
    bordered
    size='small'
    column={{xs: 1, md: 2}}
    classNames={{
      label: 'whitespace-nowrap max-[481px]:px-2',
      content: 'max-[481px]:px-2',
    }}
    items={characteristicItems(data)
      .filter(({key}) => !hiddenKeys.has(key))
      .map(({key, label, value}) => {
        if (key === 'prposArea1') {
          return {
            key: 'prposArea',
            label: '용도지역',
            span: 'filled',
            classNames: {content: 'break-keep'},
            children: orDash(characteristicZoneText(data)),
          }
        }
        return {key, label, children: value}
      })}
  />
)

export default LandCharacteristicPanel
