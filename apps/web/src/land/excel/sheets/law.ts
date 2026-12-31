import type {LandUseLaw} from '@archi/types'
import type {Sheet} from 'write-excel-file/browser'
import {toSheet} from '@/land/excel/excelStyles'
import {LAND_SHEET_NAMES} from '@/land/excel/siteReport'
// 표기 순서(0 법령명, 1 조, 2 항, 3 호, 4 목, 5 목의 하위)만큼 법령 내용을 들여 쓴다. 법령 코드를 함께 적어, 내용만 같고 다른 조문은 지우지 않는다.
export const lawSheet = (laws: LandUseLaw[]): Sheet<Blob> => {
  // 법령명과 조 제목은 법령 코드가 같아 내용까지 함께 봐야 구분된다.
  const levelKey = (lawFullCd: string, lawContents: string) =>
    `${lawFullCd} ${lawContents}`
  const levels = new Map(
    laws.map(({lawFullCd, lawContents, lawLevel}) => [
      levelKey(lawFullCd, lawContents),
      Number(lawLevel) || 0,
    ]),
  )
  return toSheet(
    LAND_SHEET_NAMES.laws,
    [
      {title: '지역지구', width: 30},
      {title: '지역지구코드', width: 14},
      {title: '법령 코드', width: 24},
      {title: '법령 내용', width: 110},
    ],
    laws.map((law) => [law.uname, law.ucode, law.lawFullCd, law.lawContents]),
    (row) => levels.get(levelKey(row[2], row[3])) ?? 0,
  )
}
