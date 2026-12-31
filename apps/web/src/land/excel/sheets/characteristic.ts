import type {Address, LandCharacteristic} from '@archi/types'
import type {Sheet} from 'write-excel-file/browser'
import {toSheet} from '@/land/excel/excelStyles'
import {LAND_SHEET_NAMES} from '@/land/excel/siteReport'
import {characteristicItems} from '@/land/landFormat'
export const characteristicSheet = (
  address: Address,
  landUseNm: string,
  data: LandCharacteristic,
): Sheet<Blob> => {
  return toSheet(
    LAND_SHEET_NAMES.characteristic,
    [
      {title: '항목', width: 20},
      {title: '내용', width: 60},
    ],
    [
      ['도로명주소', address.roadAddress || '-'],
      ['지번주소', address.jibunAddress || '-'],
      ['토지이용행위(용도)', landUseNm],
      ...characteristicItems(data).map(({label, value}) => [label, value]),
    ],
  )
}
