/** 상세 조회 결과를 Excel 파일로 만든다. 조회 항목마다 시트 하나를 두고, 파일에서 똑같이 보이는 행은 한 번만 적는다. */
import type {
  Address,
  LandCharacteristic,
  LandUseLaw,
  LandUsePlan,
  LandUseRegulation,
} from '@archi/types'
import {max, range, uniqBy} from 'lodash'
import type {Cell, Sheet} from 'write-excel-file/browser'
import {characteristicItems} from './landFormat'
import {isTextTable} from './lawText'

export interface LandDetail {
  characteristic: LandCharacteristic
  plans: LandUsePlan[]
  laws: LandUseLaw[]
  regulations: LandUseRegulation[]
}

/** 기존 파일의 시트명은 유지하고 화면에서도 같은 이름을 안내한다. */
export const LAND_SHEET_NAMES = {
  characteristic: '토지특성',
  plans: '토지이용계획',
  laws: '법령정보',
  regulations: '행위제한정보',
} as const satisfies Record<keyof LandDetail, string>

// Excel은 한 칸에 32,767자까지만 담는다. 넘는 별표는 다음 행에 이어 적는다.
const CELL_LIMIT = 32767
// 글자 그림 표는 상자 문자를 2칸으로 그리는 고정폭 글꼴이어야 칸이 맞는다.
const TABLE_FONT = '굴림체'

interface Column {
  title: string
  width: number
}

/** 긴 글을 Excel 칸에 담을 수 있는 길이로 나눈다. */
const splitCell = (text: string): string[] => {
  return range(0, Math.max(text.length, 1), CELL_LIMIT).map((start) =>
    text.slice(start, start + CELL_LIMIT),
  )
}

const toSheet = (
  name: string,
  columns: Column[],
  rows: string[][],
  indentOf: (row: string[]) => number = () => 0,
): Sheet<Blob> => {
  const header: Cell[] = columns.map(({title}) => ({
    value: title,
    fontWeight: 'bold',
    backgroundColor: '#F0F0F0',
  }))
  const body = uniqBy(rows, (row) => JSON.stringify(row)).flatMap((row) => {
    const parts = row.map(splitCell)
    return range(max(parts.map((part) => part.length)) ?? 1).map((line) =>
      parts.map((part, index): Cell => {
        const value = part[line] ?? ''
        return {
          value,
          wrap: true,
          alignVertical: 'top',
          indent: index === columns.length - 1 ? indentOf(row) : undefined,
          fontFamily: isTextTable(value) ? TABLE_FONT : undefined,
        }
      }),
    )
  })

  return {
    sheet: name,
    data: [header, ...body],
    columns: columns.map(({width}) => ({width})),
    stickyRowsCount: 1,
  }
}

const characteristicSheet = (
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

const planSheet = (plans: LandUsePlan[]): Sheet<Blob> => {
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

// 표기 순서(0 법령명, 1 조, 2 항, 3 호, 4 목, 5 목의 하위)만큼 법령 내용을 들여 쓴다. 법령 코드를 함께 적어, 내용만 같고 다른 조문은 지우지 않는다.
const lawSheet = (laws: LandUseLaw[]): Sheet<Blob> => {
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

/** 행위와 토지이용 하나가 한 행이다. 규제 정보가 없는 지역지구도 빠뜨리지 않고 적는다. */
const regulationSheet = (regulations: LandUseRegulation[]): Sheet<Blob> => {
  const rows = regulations.flatMap((regulation) => {
    const zone = [
      regulation.uname,
      regulation.ucode,
      regulation.ucodeRefLawNm ?? '',
    ]
    if (regulation.acts.length === 0) {
      return [[...zone, '', '규제 정보 없음(별도 확인 필요)', '', '', '', '']]
    }
    return regulation.acts.flatMap((act) => {
      const head = [...zone, act.actNm, act.regNm, act.conditions.join('\n')]
      if (act.landUses.length === 0) return [[...head, '', '', '']]
      return act.landUses.map((landUse) => [
        ...head,
        landUse.nodeDesc,
        landUse.refLaws.join('\n'),
        landUse.defRef ?? '',
      ])
    })
  })

  return toSheet(
    LAND_SHEET_NAMES.regulations,
    [
      {title: '지역지구', width: 24},
      {title: '지역지구코드', width: 14},
      {title: '근거 법령', width: 28},
      {title: '행위', width: 20},
      {title: '가능여부', width: 14},
      {title: '조건·예외사항', width: 60},
      {title: '토지이용', width: 24},
      {title: '참조 법령', width: 30},
      {title: '정의 및 참조사항', width: 60},
    ],
    rows,
  )
}

export const landSheets = (
  address: Address,
  landUseNm: string,
  detail: LandDetail,
): Sheet<Blob>[] => {
  return [
    characteristicSheet(address, landUseNm, detail.characteristic),
    planSheet(detail.plans),
    lawSheet(detail.laws),
    regulationSheet(detail.regulations),
  ]
}

/** 파일 이름에 쓸 수 없는 글자는 _로 바꾼다. */
export const landExcelFileName = (
  address: Address,
  landUseNm: string,
): string => {
  const place = address.jibunAddress || address.roadAddress
  return `ARCHI_${place}_${landUseNm}.xlsx`.replace(/[\\/:*?"<>|]/g, '_')
}

/** 엑셀 라이브러리는 내려받을 때만 불러온다. */
export const downloadLandExcel = async (
  address: Address,
  landUseNm: string,
  detail: LandDetail,
): Promise<void> => {
  const {default: writeExcelFile} = await import('write-excel-file/browser')
  await writeExcelFile(landSheets(address, landUseNm, detail)).toFile(
    landExcelFileName(address, landUseNm),
  )
}
