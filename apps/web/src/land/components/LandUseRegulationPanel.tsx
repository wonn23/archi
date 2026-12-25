import type {LandUseAct, LandUseRegulation} from '@archi/types'
import {Card, Tag, Typography} from 'antd'
import type {FunctionComponent} from 'react'
import LawText from './LawText'

interface LandUseRegulationPanelProps {
  data: LandUseRegulation[]
}

/** 가능여부에 따라 태그 색을 고른다. 조건부 가능 등은 주의 색으로 둔다. */
const regColor = (regNm: string): string => {
  if (regNm === '가능') return 'processing'
  if (regNm.includes('금지') || regNm.includes('불가')) return 'error'
  return 'warning'
}

const ActView: FunctionComponent<{act: LandUseAct}> = ({act}) => (
  <div className='separated flex flex-col gap-1 pt-2 first:pt-0'>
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
              <LawText text={condition} variant='body' />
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
          <div className='caption secondary'>
            참조 법령: {landUse.refLaws.join(', ')}
          </div>
        )}
        {landUse.defRef && (
          <LawText text={landUse.defRef} className='caption secondary' />
        )}
      </div>
    ))}
  </div>
)

/** 규제 정보가 있는 지역지구만 카드로 보여 준다. 정보가 없는 곳은 제한이 없다는 뜻이 아니므로 이름을 남겨 따로 확인하게 한다. */
const LandUseRegulationPanel: FunctionComponent<
  LandUseRegulationPanelProps
> = ({data}) => {
  const regulated = data.filter((regulation) => regulation.acts.length > 0)
  const unknown = data.filter((regulation) => regulation.acts.length === 0)

  return (
    <div className='flex flex-col gap-3'>
      {regulated.map((regulation) => (
        <Card
          key={regulation.ucode}
          size='small'
          title={<div className='whitespace-normal'>{regulation.uname}</div>}
        >
          <div className='flex flex-col gap-2'>
            {regulation.ucodeRefLawNm?.trim() && (
              <span className='secondary'>{regulation.ucodeRefLawNm}</span>
            )}
            <div className='flex flex-col gap-2'>
              {regulation.acts.map((act, index) => (
                <ActView key={`${act.actNm}-${index}`} act={act} />
              ))}
            </div>
          </div>
        </Card>
      ))}
      {unknown.length > 0 && (
        <Typography.Text type='secondary'>
          규제 정보가 없어 별도 확인이 필요한 지역지구:{' '}
          {unknown.map((regulation) => regulation.uname).join(', ')}
        </Typography.Text>
      )}
    </div>
  )
}

export default LandUseRegulationPanel
