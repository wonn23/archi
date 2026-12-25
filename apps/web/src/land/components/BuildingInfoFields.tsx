import {QuestionCircleOutlined} from '@ant-design/icons'
import {Button, Form, Tooltip} from 'antd'
import NumberInput from '@/components/NumberInput'
import LandUseActivitySelect from '@/land/components/LandUseActivitySelect'
import type {AreaErrors, DesignValues} from '@/land/designValues'
import {roundNumber} from '@/lib/roundNumber'

interface BuildingInfoFieldsProps {
  registeredArea: number | null
  values?: DesignValues
  errors?: AreaErrors
  onAreaInput?: (name: keyof AreaErrors, text: string) => void
}

const areaFields = [
  [
    'siteArea',
    '대지면적',
    '기본값은 토지대장 면적입니다. 건축선과 도로 사이 등 법정 제외 면적을 확인하고 산정 대지면적을 입력하세요.',
  ],
  [
    'buildingArea',
    '건축면적',
    '외벽 중심선 등을 기준으로 법정 예외를 반영한 건축면적입니다. 같은 대지의 존치 건물까지 합산하세요.',
  ],
  [
    'grossFloorArea',
    '연면적',
    '같은 대지의 모든 건축물에 대해 각 층의 바닥면적을 합산하세요.',
  ],
  [
    'floorAreaForFar',
    '용적률 산정용 연면적',
    '전체 연면적에서 지하층, 지상층의 해당 건축물 부속 주차용 면적 등 법정 제외분을 뺀 합계입니다. 주차장 입력값은 자동 차감하지 않습니다.',
  ],
  [
    'parkingFloorArea',
    '주차장 면적',
    '연면적에 포함된 주차시설 바닥면적만 입력하세요. 옥외 주차장 등 연면적에 포함되지 않은 면적은 제외하세요.',
  ],
] as const

const FieldLabel = ({children}: {children: string}) => (
  <span className='strong body-copy'>{children}</span>
)

const BuildingInfoFields = ({
  registeredArea,
  values,
  errors = {},
  onAreaInput,
}: BuildingInfoFieldsProps) => {
  const area = values?.siteArea ?? registeredArea
  const warning =
    area != null &&
    !errors.siteArea &&
    values?.buildingArea != null &&
    values.buildingArea > area
      ? '건축면적이 대지면적보다 큽니다. 입력값과 산정 기준을 확인하세요.'
      : undefined
  const placeholders = {
    siteArea:
      registeredArea == null
        ? undefined
        : `토지대장 ${roundNumber(String(registeredArea), 4)}`,
    buildingArea: '선택 입력',
    grossFloorArea: '예: 1,000',
    floorAreaForFar: '선택 입력',
    parkingFloorArea: undefined,
  }
  return (
    <div className='grid grid-cols-2 items-start gap-3 min-[1021px]:gap-4'>
      <Form.Item
        className='col-span-2'
        name='landUseNm'
        label={<FieldLabel>건물 용도</FieldLabel>}
      >
        <LandUseActivitySelect />
      </Form.Item>
      {areaFields.map(([name, label, help]) => {
        const error = errors[name]
        const note = name === 'buildingArea' ? warning : undefined
        return (
          <div
            key={name}
            className={
              name === 'buildingArea' || name === 'grossFloorArea'
                ? 'min-w-0'
                : 'col-span-2'
            }
          >
            <div className='mb-1 flex items-center gap-1'>
              <label htmlFor={name}>
                <FieldLabel>{label}</FieldLabel>
              </label>
              <Tooltip title={help} trigger={['focus', 'hover', 'click']}>
                <Button
                  size='small'
                  type='text'
                  aria-label={`${label} 도움말`}
                  icon={<QuestionCircleOutlined aria-hidden='true' />}
                />
              </Tooltip>
            </div>
            <Form.Item
              name={name}
              help={
                error || note ? (
                  <span className={error ? 'area-error' : 'area-warning'}>
                    {error ?? note}
                  </span>
                ) : undefined
              }
              validateStatus={error ? 'error' : note ? 'warning' : undefined}
            >
              <NumberInput
                suffix={<span className='secondary'>㎡</span>}
                onInput={(text) => onAreaInput?.(name, text)}
                onStep={() => onAreaInput?.(name, '')}
                onBlur={({target}) => onAreaInput?.(name, target.value)}
                step={100}
                min={undefined}
                changeOnBlur={false}
                inputMode='decimal'
                aria-invalid={!!error}
                aria-description={help}
                placeholder={placeholders[name]}
              />
            </Form.Item>
          </div>
        )
      })}
      <Form.Item name='groundFloors' label={<FieldLabel>지상 층수</FieldLabel>}>
        <NumberInput suffix='층' precision={0} />
      </Form.Item>
      <Form.Item
        name='basementFloors'
        label={<FieldLabel>지하 층수</FieldLabel>}
      >
        <NumberInput suffix='층' precision={0} />
      </Form.Item>
    </div>
  )
}

export default BuildingInfoFields
