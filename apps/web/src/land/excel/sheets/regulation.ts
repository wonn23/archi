import type {LandUseRegulation} from '@archi/types'
import type {Sheet} from 'write-excel-file/browser'
import {toSheet} from '@/land/excel/excelStyles'
import {LAND_SHEET_NAMES} from '@/land/excel/siteReport'
/** 행위와 토지이용 하나가 한 행이다. 규제 정보가 없는 지역지구도 빠뜨리지 않고 적는다. */
export const regulationSheet = (
  regulations: LandUseRegulation[],
  landUseNm: string,
): Sheet<Blob> => {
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
    landUseNm
      ? rows
      : [
          [
            '',
            '',
            '',
            '',
            '입력 필요',
            '건물 용도를 선택한 후 다시 내려받으세요.',
            '',
            '',
            '',
          ],
        ],
  )
}
