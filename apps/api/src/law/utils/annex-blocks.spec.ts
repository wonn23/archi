import {describe, expect, it} from 'vitest'
import {type AnnexTable, toAnnexBlocks} from './annex-blocks'

describe('toAnnexBlocks', () => {
  it('글과 마크다운 표를 나누고 글의 꺾쇠괄호는 남긴다', () => {
    const blocks = toAnnexBlocks(
      '## <u>설치기준</u> <개정 2023. 3. 21.>\n\n| 시설물 | 기준 |\n| --- | --- |\n| 위락시설<br>(전부) | 1대 |\n비고',
    )
    expect(blocks).toEqual([
      '설치기준 <개정 2023. 3. 21.>',
      {
        header: [['시설물', '기준']],
        rows: [
          {
            cells: ['위락시설\n(전부)', '1대'],
            filledCells: ['위락시설\n(전부)', '1대'],
          },
        ],
      },
      '비고',
    ])
  })

  it('HTML 표의 세로로 합친 칸을 이어진 행에 채운다', () => {
    const [table] = toAnnexBlocks(
      '<table><tr><th colspan="2">용도</th><th>건폐율</th></tr>' +
        '<tr><td rowspan="2">주거</td><td>전용</td><td>50</td></tr>' +
        '<tr><td>일반</td><td>60</td></tr></table>',
    ) as AnnexTable[]
    expect(table?.header).toEqual([['용도', '', '건폐율']])
    expect(table?.rows).toEqual([
      {cells: ['주거', '전용', '50'], filledCells: ['주거', '전용', '50']},
      {cells: ['', '일반', '60'], filledCells: ['주거', '일반', '60']},
    ])
  })

  it('칸 안의 표는 그 칸의 글로 편다', () => {
    const [table, after] = toAnnexBlocks(
      '<table><tr><td>가</td><td>앞<table><tr><td>1</td><td>2</td></tr></table>뒤</td></tr></table>끝',
    ) as [AnnexTable, string]
    const [row] = table.rows
    expect(row?.cells).toHaveLength(2)
    expect(row?.cells[1]?.replace(/\s+/g, ' ')).toBe('앞1 2 뒤')
    expect(after).toBe('끝')
  })
})
