import type {LandRegister} from '@archi/types'
import {Descriptions} from 'antd'
import type {FunctionComponent} from 'react'
import {formatNumber, orDash} from '@/land/landFormat'

interface LandRegisterPanelProps {
  data: LandRegister
}

const LandRegisterPanel: FunctionComponent<LandRegisterPanelProps> = ({data}) => (
  <Descriptions
    bordered
    size='small'
    column={{xs: 1, md: 2}}
    items={[
      {key: 'pnu', label: 'PNU', children: data.pnu},
      {key: 'ldCode', label: '법정동', children: `${orDash(data.ldCodeNm)} (${data.ldCode})`},
      {key: 'mnnmSlno', label: '지번', children: orDash(data.mnnmSlno)},
      {key: 'regstrSe', label: '대장구분', children: orDash(data.regstrSeCodeNm)},
      {key: 'lndcgr', label: '지목', children: orDash(data.lndcgrCodeNm)},
      {key: 'lndpclAr', label: '면적', children: formatNumber(data.lndpclAr, '㎡')},
      {key: 'posesnSe', label: '소유구분', children: orDash(data.posesnSeCodeNm)},
      {key: 'cnrsPsnCo', label: '소유(공유)인수', children: formatNumber(data.cnrsPsnCo, '명')},
      {key: 'ladFrtlSc', label: '축척', children: orDash(data.ladFrtlScNm)},
      {key: 'lastUpdtDt', label: '데이터기준일자', children: orDash(data.lastUpdtDt)},
    ]}
  />
)

export default LandRegisterPanel
