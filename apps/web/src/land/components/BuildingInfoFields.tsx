import {Form} from 'antd'
import type {FunctionComponent} from 'react'
import NumberInput from '@/components/NumberInput'
import LandUseActivitySelect from '@/land/components/LandUseActivitySelect'

interface BuildingInfoFieldsProps {
  /** 토지대장 면적(㎡). 모르면 null */
  registeredArea: number | null
}

const FieldLabel = ({children}: {children: string}) => (
  <span className='strong body-copy'>{children}</span>
)

/** 건물 정보 입력칸. 감싸는 Form이 값을 관리한다. */
const BuildingInfoFields: FunctionComponent<BuildingInfoFieldsProps> = ({
  registeredArea,
}) => (
  <div className='grid grid-cols-2 items-end gap-3 min-[1021px]:gap-4'>
    <Form.Item
      className='col-span-2'
      name='landUseNm'
      label={<FieldLabel>건물 용도</FieldLabel>}
    >
      <LandUseActivitySelect />
    </Form.Item>
    <Form.Item name='siteArea' label={<FieldLabel>대지면적</FieldLabel>}>
      <NumberInput
        suffix='㎡'
        step={100}
        min={0.01}
        placeholder={
          registeredArea === null
            ? undefined
            : `토지대장 ${registeredArea.toLocaleString()}`
        }
      />
    </Form.Item>
    <Form.Item name='grossFloorArea' label={<FieldLabel>연면적</FieldLabel>}>
      <NumberInput suffix='㎡' step={100} placeholder='예: 1,000' />
    </Form.Item>
    <Form.Item
      name='parkingFloorArea'
      label={<FieldLabel>주차장 면적</FieldLabel>}
    >
      <NumberInput suffix='㎡' step={100} />
    </Form.Item>
    <Form.Item name='groundFloors' label={<FieldLabel>지상 층수</FieldLabel>}>
      <NumberInput suffix='층' precision={0} />
    </Form.Item>
    <Form.Item name='basementFloors' label={<FieldLabel>지하 층수</FieldLabel>}>
      <NumberInput suffix='층' precision={0} />
    </Form.Item>
    <Form.Item name='buildingHeight' label={<FieldLabel>건물 높이</FieldLabel>}>
      <NumberInput suffix='m' step={0.1} />
    </Form.Item>
    <Form.Item
      className='col-span-2'
      name='northBoundaryDistance'
      label={<FieldLabel>정북 경계까지 거리</FieldLabel>}
    >
      <NumberInput suffix='m' step={0.1} />
    </Form.Item>
  </div>
)

export default BuildingInfoFields
