import type {LandCharacteristic} from '@archi/types'

/** 처음 나온 순서를 지키며 중복을 뺀다. */
export const uniq = <T>(values: T[]): T[] => {
  return [...new Set(values)]
}

/** 브이월드가 문자열로 보내는 숫자를 천 단위 쉼표로 적는다. 숫자가 아니면 그대로 둔다. */
export const formatNumber = (value: string, unit = ''): string => {
  if (!value) return '-'
  const number = Number(value)
  if (Number.isNaN(number)) return value
  return `${number.toLocaleString('ko-KR')}${unit}`
}

/** 비어 있는 값은 '-'로 적는다. */
export const orDash = (value: string | null | undefined): string => {
  return value || '-'
}

/** 토지특성 한 건을 화면과 Excel에 같은 이름·표기로 적을 항목 목록으로 바꾼다. 코드가 함께 오는 항목은 이름만 적는다. */
export const characteristicItems = (data: LandCharacteristic) => {
  return [
    {key: 'pnu', label: 'PNU', value: data.pnu},
    {key: 'ladSn', label: '토지일련번호', value: orDash(data.ladSn)},
    {key: 'ldCode', label: '법정동', value: orDash(data.ldCodeNm)},
    {key: 'regstrSe', label: '대장구분', value: orDash(data.regstrSeCodeNm)},
    {key: 'mnnmSlno', label: '지번', value: orDash(data.mnnmSlno)},
    {
      key: 'stdr',
      label: '기준연월',
      value: `${data.stdrYear}년 ${data.stdrMt}월`,
    },
    {key: 'lndcgr', label: '지목', value: orDash(data.lndcgrCodeNm)},
    {
      key: 'lndpclAr',
      label: '토지면적',
      value: formatNumber(data.lndpclAr, '㎡'),
    },
    {key: 'prposArea1', label: '용도지역1', value: orDash(data.prposArea1Nm)},
    {key: 'prposArea2', label: '용도지역2', value: orDash(data.prposArea2Nm)},
    {
      key: 'ladUseSittn',
      label: '토지이용상황',
      value: orDash(data.ladUseSittnNm),
    },
    {key: 'tpgrphHg', label: '지형높이', value: orDash(data.tpgrphHgCodeNm)},
    {key: 'tpgrphFrm', label: '지형형상', value: orDash(data.tpgrphFrmCodeNm)},
    {key: 'roadSide', label: '도로접면', value: orDash(data.roadSideCodeNm)},
    {
      key: 'pblntfPclnd',
      label: '공시지가',
      value: formatNumber(data.pblntfPclnd, '원/㎡'),
    },
    {
      key: 'lastUpdtDt',
      label: '데이터기준일자',
      value: orDash(data.lastUpdtDt),
    },
  ]
}
