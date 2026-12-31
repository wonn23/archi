import type {LandUsePlan} from '@archi/types'
import type {Sheet} from 'write-excel-file/browser'
import {toSheet} from '@/land/excel/excelStyles'
import {LAND_SHEET_NAMES} from '@/land/excel/siteReport'
export const planSheet = (plans: LandUsePlan[]): Sheet<Blob> => {
  return toSheet(
    LAND_SHEET_NAMES.plans,
    [
      {title: '저촉여부', width: 10},
      {title: '용도지역지구명', width: 40},
      {title: '코드', width: 12},
      {title: '도면번호', width: 40},
      {title: '등록일자', width: 14},
      {title: '데이터기준일자', width: 16},
    ],
    plans.map((plan) => [
      plan.cnflcAtNm,
      plan.prposAreaDstrcCodeNm,
      plan.prposAreaDstrcCode,
      plan.manageNo,
      plan.registDt,
      plan.lastUpdtDt,
    ]),
  )
}
