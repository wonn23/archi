import type {NorthSunlightReviewQuery} from '@archi/types'
import {Alert, Button, Flex, Form, InputNumber, Select, Spin} from 'antd'
import {useState, type FunctionComponent} from 'react'
import {useNorthSunlightReviewQuery} from '@/north-sunlight-review/northSunlightReview.queries'
import NorthSunlightReviewResult from './NorthSunlightReviewResult'

const BUILDING_USES = [
  '단독주택',
  '다가구주택',
  '다세대주택',
  '연립주택',
  '아파트',
  '기숙사',
  '근린생활시설',
  '업무시설',
  '기타',
].map((value) => ({value, label: value}))

interface DesignValues {
  buildingHeightM: number
  northBoundaryDistanceM: number
  floors?: number
  buildingUse?: string
}

/** 설계값(높이·정북 이격·층수·용도)을 넣어 정북 일조 높이제한 적합 여부를 판정한다. */
const NorthSunlightReviewPanel: FunctionComponent<{pnu: string | null}> = ({
  pnu,
}) => {
  const [query, setQuery] = useState<NorthSunlightReviewQuery | null>(null)
  const review = useNorthSunlightReviewQuery(query)

  const submit = (values: DesignValues) => {
    const {buildingHeightM, northBoundaryDistanceM, floors, buildingUse} =
      values
    if (!pnu) return
    setQuery({
      pnu,
      buildingHeightM: String(buildingHeightM),
      northBoundaryDistanceM: String(northBoundaryDistanceM),
      ...(floors ? {floors: String(floors)} : {}),
      // '기타'는 용도 단서를 따질 수 없으므로 넘기지 않는다.
      ...(buildingUse && buildingUse !== '기타' ? {buildingUse} : {}),
    })
  }

  return (
    <div className='flex flex-col'>
      <Form<DesignValues> onFinish={submit}>
        <Flex gap={16}>
          <Form.Item
            name='buildingHeightM'
            label='건물 높이'
            rules={[{required: true, message: '높이를 입력하세요'}]}
          >
            <InputNumber
              style={{width: '100%'}}
              min={0.01}
              step={0.1}
              suffix='m'
            />
          </Form.Item>
          <Form.Item
            name='northBoundaryDistanceM'
            label='정북 경계까지 거리'
            rules={[{required: true, message: '거리를 입력하세요'}]}
          >
            <InputNumber
              style={{width: '100%'}}
              min={0}
              step={0.1}
              suffix='m'
            />
          </Form.Item>
          <Form.Item name='floors' label='층수'>
            <InputNumber
              style={{width: '100%'}}
              min={1}
              precision={0}
              suffix='층'
            />
          </Form.Item>
          <Form.Item name='buildingUse' label='용도'>
            <Select
              style={{width: 120}}
              // 목록은 선택창보다 넓어도 용도 이름이 잘리지 않게 글자 길이에 맞춘다.
              popupMatchSelectWidth={false}
              allowClear
              placeholder='선택'
              options={BUILDING_USES}
            />
          </Form.Item>
          <Form.Item>
            <Button type='primary' htmlType='submit' disabled={!pnu}>
              판정
            </Button>
          </Form.Item>
        </Flex>
      </Form>
      {review.isFetching && <Spin />}
      {review.error && (
        <Alert type='error' showIcon message={review.error.message} />
      )}
      {review.data && !review.isFetching && (
        <NorthSunlightReviewResult data={review.data} />
      )}
    </div>
  )
}

export default NorthSunlightReviewPanel
