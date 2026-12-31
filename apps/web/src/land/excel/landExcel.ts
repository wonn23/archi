import type {Address} from '@archi/types'
import type {Sheet} from 'write-excel-file/browser'
import {prepareReport, type LandDetail, type SiteReport} from './siteReport'
import {designOverviewSheet} from '@/land/excel/sheets/designOverview'
import {legalReviewSheet} from '@/land/excel/sheets/legalReview'
import {legalBasisSheet} from '@/land/excel/sheets/legalBasis'
import {characteristicSheet} from '@/land/excel/sheets/characteristic'
import {planSheet} from '@/land/excel/sheets/landUsePlan'
import {lawSheet} from '@/land/excel/sheets/law'
import {regulationSheet} from '@/land/excel/sheets/regulation'
export const landSheets = (
  address: Address,
  landUseNm: string,
  detail: LandDetail,
  report: SiteReport,
): Sheet<Blob>[] => {
  const prepared = prepareReport(report)
  return [
    designOverviewSheet(address, detail, prepared),
    legalReviewSheet(prepared),
    legalBasisSheet(prepared),
    characteristicSheet(address, landUseNm, detail.characteristic),
    planSheet(detail.plans),
    lawSheet(detail.laws),
    regulationSheet(detail.regulations, landUseNm),
  ]
}

/** 파일 이름에 쓸 수 없는 글자는 _로 바꾼다. */
export const landExcelFileName = (
  address: Address,
  landUseNm: string,
): string => {
  const place = address.jibunAddress || address.roadAddress
  return `ARCHI_${place}_${landUseNm || '용도 미입력'}.xlsx`.replace(
    /[\\/:*?"<>|]/g,
    '_',
  )
}

/** 엑셀 라이브러리는 내려받을 때만 불러온다. */
export const downloadLandExcel = async ({
  address,
  detail,
  report,
}: {
  address: Address
  detail: LandDetail
  report: SiteReport
}): Promise<void> => {
  const {
    plan: {landUseNm},
  } = report
  const {default: writeExcelFile} = await import('write-excel-file/browser')
  await writeExcelFile(landSheets(address, landUseNm, detail, report)).toFile(
    landExcelFileName(address, landUseNm),
  )
}
