import {Form, Input, InputNumber, Select} from 'antd'
import type {ReviewConditions} from '@archi/types'
import {conditionGroups, labels} from './conditions'

const options = (choices: string[]) =>
  choices.map((value) => ({label: value, value}))
type Opinions = NonNullable<ReviewConditions['stairCases']>
const OpinionsField = ({
  value,
  onChange,
}: {
  value?: Opinions | null
  onChange?: (v: Opinions) => void
}) => (
  <div className='grid grid-cols-2 gap-2 sm:grid-cols-3'>
    {Array.from({length: 5}, (_, i) => (
      <div key={i}>
        제{i + 1}호
        <Select
          aria-label={'제' + (i + 1) + '호 검토 의견'}
          options={options(['해당', '비해당', '미확인'])}
          value={value?.[i] ?? '미확인'}
          onChange={(v) => {
            const next: Opinions = value ? [...value] : Array(5).fill('미확인')
            next[i] = v
            onChange?.(next)
          }}
        />
      </div>
    ))}
  </div>
)
const Field = ({name}: {name: keyof ReviewConditions}) => {
  const props = {name, label: labels[name]}
  if (name === 'stairCases')
    return (
      <Form.Item {...props} className='col-span-full'>
        <OpinionsField />
      </Form.Item>
    )
  if (name === 'repeal' || name === 'oppositeTerrain')
    return (
      <Form.Item {...props}>
        <Select
          allowClear
          placeholder='미확인'
          options={options(
            name === 'repeal'
              ? [
                  '무대체폐지',
                  '후속미확보',
                  '구법검토',
                  '잔존근거',
                  '이동',
                  '분할',
                  '번호재사용',
                ]
              : ['평지', '경사지', '하천', '철도', '기타'],
          )}
        />
      </Form.Item>
    )
  if (name === 'lineDate' || name === 'repealDate')
    return (
      <Form.Item {...props}>
        <Input type='date' />
      </Form.Item>
    )
  if (
    [
      'floorUse',
      'eventType',
      'repealSource',
      'successorKey',
      'residualSource',
      'lineNumber',
    ].includes(name)
  )
    return (
      <Form.Item {...props}>
        <Input
          maxLength={name === 'floorUse' ? 80 : 100}
          placeholder='미확인'
        />
      </Form.Item>
    )
  const floor = name === 'floorNumber'
  const integer = floor || name === 'unitsOnFloor' || name === 'buildingFloors'
  if (integer || /M2?$/.test(name) || name === 'cornerAngle')
    return (
      <Form.Item
        {...props}
        rules={[
          {
            validator: async (_, v?: number) => {
              if (
                v != null &&
                ((integer && !Number.isInteger(v)) ||
                  (floor ? v === 0 : v < (integer ? 1 : 0)))
              )
                throw new Error(
                  floor
                    ? '0을 제외한 정수를 입력하세요.'
                    : integer
                      ? '1 이상 정수를 입력하세요.'
                      : '0 이상을 입력하세요.',
                )
            },
          },
        ]}
      >
        <InputNumber controls={false} className='w-full' placeholder='미확인' />
      </Form.Item>
    )
  return (
    <Form.Item
      {...props}
      getValueProps={(v?: boolean | null) => ({
        value: v == null ? undefined : v ? '예' : '아니요',
      })}
      normalize={(v?: string) => (v == null ? null : v === '예')}
    >
      <Select
        placeholder='미확인'
        allowClear
        options={options(['예', '아니요'])}
      />
    </Form.Item>
  )
}
const ConditionFields = () => (
  <div className='grid min-w-0 gap-2'>
    <div className='secondary'>
      추가 조건은 선택 사항입니다. 비워 둔 값은 미확인으로 남습니다.
    </div>
    {Object.entries(conditionGroups).map(([title, fields]) => (
      <details key={title} className='surface min-w-0 px-3'>
        <summary className='strong cursor-pointer py-3'>{title} 조건</summary>
        <div className='grid grid-cols-1 gap-4 pb-4 sm:grid-cols-2'>
          {(Object.keys(fields) as (keyof ReviewConditions)[]).map((name) => (
            <Field key={name} name={name} />
          ))}
        </div>
      </details>
    ))}
  </div>
)
export default ConditionFields
