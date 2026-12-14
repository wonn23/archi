import type {LandUseAct, LandUseRegulation} from '@archi/types'
import {Card, Empty, Tag, Typography} from 'antd'
import type {FunctionComponent} from 'react'
import LawText from './LawText'

interface LandUseRegulationPanelProps {
  data: LandUseRegulation[]
}

/** 가능여부에 따라 태그 색을 고른다. 조건부 가능 등은 주의 색으로 둔다. */
function regColor(regNm: string): string {
  if (regNm === '가능') return 'success'
  if (regNm.includes('금지') || regNm.includes('불가')) return 'error'
  return 'warning'
}

const ActView: FunctionComponent<{act: LandUseAct}> = ({act}) => (
  <div className='flex flex-col gap-2 border-t border-gray-200 pt-3 first:border-t-0 first:pt-0'>
    <div className='flex items-center gap-2'>
      <Tag color={regColor(act.regNm)}>{act.regNm}</Tag>
      <Typography.Text strong>{act.actNm}</Typography.Text>
    </div>
    {act.conditions.length > 0 && (
      <div>
        <Typography.Text type='secondary'>조건·예외사항</Typography.Text>
        <ul className='m-0 list-disc pl-5'>
          {act.conditions.map((condition, index) => (
            <li key={index}>
              <LawText text={condition} />
            </li>
          ))}
        </ul>
      </div>
    )}
    {act.landUses.map((landUse, index) => (
      <div key={`${landUse.nodeDesc}-${index}`}>
        <Typography.Text type='secondary'>토지이용: </Typography.Text>
        {landUse.nodeDesc}
        {landUse.refLaws.length > 0 && (
          <div className='text-xs text-gray-500'>참조 법령: {landUse.refLaws.join(', ')}</div>
        )}
        {landUse.defRef && <LawText text={landUse.defRef} className='text-xs text-gray-500' />}
      </div>
    ))}
  </div>
)

const LandUseRegulationPanel: FunctionComponent<LandUseRegulationPanelProps> = ({data}) => (
  <div className='flex flex-col gap-3'>
    {data.map((regulation) => (
      <Card
        key={regulation.ucode}
        size='small'
        title={`${regulation.uname} (${regulation.ucode})`}
        extra={regulation.ucodeRefLawNm}
      >
        {regulation.acts.length === 0 ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description='이 행위에 대한 규제 정보가 없습니다' />
        ) : (
          <div className='flex flex-col gap-3'>
            {regulation.acts.map((act, index) => (
              <ActView key={`${act.actNm}-${index}`} act={act} />
            ))}
          </div>
        )}
      </Card>
    ))}
  </div>
)

export default LandUseRegulationPanel
