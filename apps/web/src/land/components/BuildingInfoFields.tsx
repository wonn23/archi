import {Form, Radio} from 'antd'
import type {FunctionComponent} from 'react'
import NumberInput from '@/components/NumberInput'
import LandUseActivitySelect from '@/land/components/LandUseActivitySelect'

interface BuildingInfoFieldsProps {
  /** 토지대장 면적(㎡). 모르면 null */
  registeredArea: number | null
}

/** 하려는 일. 신축만 검토할 수 있고, 증축·용도변경은 기존 건물 정보가 필요해 아직 고를 수 없다. */
const ACTION_OPTIONS = [
  {label: '신축', value: '신축'},
  {label: '증축 (준비 중)', value: '증축', disabled: true},
  {label: '용도변경 (준비 중)', value: '용도변경', disabled: true},
]

const FieldLabel = ({children}: {children: string}) => (
  <span className='text-sm font-medium text-gray-900'>{children}</span>
)

/** 건물 정보 입력칸. 감싸는 Form이 값을 관리한다. */
const BuildingInfoFields: FunctionComponent<BuildingInfoFieldsProps> = ({
  registeredArea,
}) => (
  <div className='flex flex-col gap-4'>
    <Form.Item
      label={<FieldLabel>무엇을 하시나요?</FieldLabel>}
      extra='기존 건물을 남기고 한 동을 더 지으면 신축이 아니라 증축입니다.'
    >
      <Radio.Group
        block
        size='large'
        optionType='button'
        buttonStyle='solid'
        options={ACTION_OPTIONS}
        value='신축'
      />
    </Form.Item>
    <Form.Item
      name='landUseNm'
      label={<FieldLabel>건물 용도 (주용도)</FieldLabel>}
    >
      <LandUseActivitySelect />
    </Form.Item>
    <div className='grid grid-cols-2 items-end gap-4 md:grid-cols-4'>
      <Form.Item name='groundFloors' label={<FieldLabel>지상 층수</FieldLabel>}>
        <NumberInput precision={0} />
      </Form.Item>
      <Form.Item
        name='basementFloors'
        label={<FieldLabel>지하 층수</FieldLabel>}
      >
        <NumberInput precision={0} />
      </Form.Item>
      <Form.Item
        name='buildingHeight'
        label={<FieldLabel>건물 높이</FieldLabel>}
      >
        <NumberInput suffix='m' step={0.1} />
      </Form.Item>
      <Form.Item
        name='northBoundaryDistance'
        label={<FieldLabel>정북 경계까지 거리</FieldLabel>}
      >
        <NumberInput suffix='m' step={0.1} />
      </Form.Item>
      <Form.Item name='siteArea' label={<FieldLabel>대지면적</FieldLabel>}>
        <NumberInput
          suffix='m²'
          step={100}
          min={0.01}
          placeholder={
            registeredArea === null
              ? undefined
              : `토지대장 ${registeredArea.toLocaleString()}`
          }
        />
      </Form.Item>
      <Form.Item name='buildingArea' label={<FieldLabel>건축면적</FieldLabel>}>
        <NumberInput suffix='m²' step={100} />
      </Form.Item>
      <Form.Item name='grossFloorArea' label={<FieldLabel>연면적</FieldLabel>}>
        <NumberInput suffix='m²' step={100} />
      </Form.Item>
      <Form.Item
        name='basementFloorArea'
        label={<FieldLabel>연면적 중 지하층 면적</FieldLabel>}
      >
        <NumberInput suffix='m²' step={100} />
      </Form.Item>
      <Form.Item
        name='parkingFloorArea'
        label={<FieldLabel>연면적 중 주차장 면적</FieldLabel>}
      >
        <NumberInput suffix='m²' step={100} />
      </Form.Item>
      <Form.Item
        name='farExcludedGroundArea'
        label={<FieldLabel>용적률 산정 제외 지상 면적</FieldLabel>}
      >
        <NumberInput suffix='m²' step={100} />
      </Form.Item>
    </div>
  </div>
)

export default BuildingInfoFields
