import type {LandCharacteristic} from '@archi/types'
import {Descriptions} from 'antd'
import type {FunctionComponent} from 'react'
import {formatNumber, orDash} from '@/land/landFormat'

interface LandCharacteristicPanelProps {
  data: LandCharacteristic
}

/** 코드와 이름이 함께 오는 항목은 '이름 (코드)'로 적는다. */
function withCode(name: string, code: string): string {
  if (!name && !code) return '-'
  return code ? `${orDash(name)} (${code})` : name
}

const LandCharacteristicPanel: FunctionComponent<LandCharacteristicPanelProps> = ({data}) => (
  <Descriptions
    bordered
    size='small'
    column={{xs: 1, md: 2}}
    items={[
      {key: 'pnu', label: 'PNU', children: data.pnu},
      {key: 'ladSn', label: '토지일련번호', children: orDash(data.ladSn)},
      {key: 'ldCode', label: '법정동', children: withCode(data.ldCodeNm, data.ldCode)},
      {key: 'regstrSe', label: '대장구분', children: withCode(data.regstrSeCodeNm, data.regstrSeCode)},
      {key: 'mnnmSlno', label: '지번', children: orDash(data.mnnmSlno)},
      {key: 'stdr', label: '기준연월', children: `${data.stdrYear}년 ${data.stdrMt}월`},
      {key: 'lndcgr', label: '지목', children: withCode(data.lndcgrCodeNm, data.lndcgrCode)},
      {key: 'lndpclAr', label: '토지면적', children: formatNumber(data.lndpclAr, '㎡')},
      {key: 'prposArea1', label: '용도지역1', children: withCode(data.prposArea1Nm, data.prposArea1)},
      {key: 'prposArea2', label: '용도지역2', children: withCode(data.prposArea2Nm, data.prposArea2)},
      {key: 'ladUseSittn', label: '토지이용상황', children: withCode(data.ladUseSittnNm, data.ladUseSittn)},
      {key: 'tpgrphHg', label: '지형높이', children: withCode(data.tpgrphHgCodeNm, data.tpgrphHgCode)},
      {key: 'tpgrphFrm', label: '지형형상', children: withCode(data.tpgrphFrmCodeNm, data.tpgrphFrmCode)},
      {key: 'roadSide', label: '도로접면', children: withCode(data.roadSideCodeNm, data.roadSideCode)},
      {key: 'pblntfPclnd', label: '공시지가', children: formatNumber(data.pblntfPclnd, '원/㎡')},
      {key: 'lastUpdtDt', label: '데이터기준일자', children: orDash(data.lastUpdtDt)},
    ]}
  />
)

export default LandCharacteristicPanel
