import {legalDbEnabled} from '@/lib/legalDb'
import ConditionFields from './ConditionFields'
import {Form, Input, InputNumber} from 'antd'
import {parts} from './reviewRequest'

const pair =
  'grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))]'
const areas = [
  ['siteM2', '대지면적'],
  ['buildingM2', '건축면적'],
  ['grossM2', '연면적'],
  ['farAreaM2', '용적률 산정용 연면적'],
  ['sharedM2', '공용면적'],
] as const

const Fields = ({previous}: {previous: boolean}) => (
  <>
    <div className={pair}>
      <Form.Item
        name='jurisdiction'
        label='관할 기관 코드'
        rules={[{pattern: /^\d{7}$/, message: '기관 코드 7자리를 입력하세요.'}]}
      >
        <Input placeholder='미정 · 예) 창원시 5670000' allowClear />
      </Form.Item>
      <Form.Item name='asOf' label='법규 기준일'>
        <Input type='date' />
      </Form.Item>
      <Form.Item
        name='zones'
        label='용도지역'
        rules={[
          {
            validator: async (_, v?: string) => {
              if (parts(v).length > 10 || parts(v).some((p) => p.length > 60))
                throw new Error('용도지역은 60자씩 10개까지 입력하세요.')
            },
          },
        ]}
      >
        <Input allowClear placeholder='여러 지역은 쉼표로 구분' />
      </Form.Item>
      <Form.Item
        name='uses'
        label='건물 용도'
        rules={[
          {
            validator: async (_, v?: string) => {
              if (parts(v).length > 20 || parts(v).some((p) => p.length > 80))
                throw new Error('용도는 80자씩 20개까지 입력하세요.')
            },
          },
        ]}
      >
        <Input allowClear placeholder='여러 용도는 쉼표로 구분' />
      </Form.Item>
      {areas.map(([key, label]) => (
        <Form.Item key={key} name={key} label={label}>
          <InputNumber
            className='w-full'
            controls={false}
            min={0}
            suffix='㎡'
            placeholder='미정'
          />
        </Form.Item>
      ))}
      <Form.Item name='eventDate' label='신청일'>
        <Input type='date' />
      </Form.Item>
      <Form.Item name='districtPlan' label='지구단위계획 지정 여부'>
        <Input maxLength={80} placeholder='미정' />
      </Form.Item>
      <Form.Item name='notice' label='고시 제목'>
        <Input maxLength={200} placeholder='미정' />
      </Form.Item>
      <Form.Item name='size' label='규모 조건'>
        <Input maxLength={40} placeholder='미정' />
      </Form.Item>
      <Form.Item name='nodeBudget' label='탐색 한도 (노드 수)'>
        <InputNumber
          className='w-full'
          controls={false}
          min={1}
          max={2000}
          precision={0}
          placeholder='서버 기본값'
        />
      </Form.Item>
    </div>
    {legalDbEnabled && <ConditionFields />}
    {previous && (
      <Form.Item name='changeReason' label='변경 사유'>
        <Input maxLength={200} placeholder='입력 조건 재검토' />
      </Form.Item>
    )}
  </>
)

export default Fields
