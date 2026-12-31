import {numberFormat} from './excelFormats'
import {max, range, uniqBy} from 'lodash'
import type {Cell, Sheet} from 'write-excel-file/browser'
import {isTextTable} from '@/land/lawText'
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

export const toSheet = (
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

type Value = string | number
export type ReportRow = Value[]

// Excel은 한 행의 높이가 제한된다. 긴 조문과 검토 사유는 항목명을 반복해 다음 행으로 잇는다.
const segments = (text: string, width: number) => {
  const chunks: string[] = []
  let part = ''
  let lines = 1
  let used = 0
  for (const char of text) {
    const size = char.charCodeAt(0) > 127 ? 2 : 1
    const breaks = char === '\n'
    const wraps = used + size > width - 3
    if (breaks || wraps) {
      used = 0
      lines++
      if (lines > 14) {
        chunks.push(part)
        part = ''
        lines = 1
      }
    }
    if (!breaks) used += size
    part += char
  }
  chunks.push(part)
  return chunks
}

export const reportTable = (
  name: string,
  widths: number[],
  titles: string[],
  rows: ReportRow[],
  memo = false,
): Sheet<Blob> => {
  const last = widths.length - 1
  const heading: Cell[] = titles.map((value) => ({
    value,
    backgroundColor: '#10485A',
    textColor: '#FFFFFF',
    fontWeight: 'bold',
    height: 30,
    alignVertical: 'center',
    indent: 1,
  }))
  const body = rows.flatMap((row) => {
    const pieces = row.map((value, i) =>
      typeof value === 'number' ? [value] : segments(value, widths[i]),
    )
    const count = Math.max(...pieces.map((p) => p.length))
    return Array.from({length: count}, (_, line) =>
      pieces.map((parts, i): Cell => {
        const label = i === 0
        const previous = row[i - 1]
        const manual =
          typeof previous === 'string' && previous.includes('직접 작성')
        const notes = (memo && i === last) || manual
        const value = parts[line] ?? (label ? row[0] + ' (계속)' : '')
        const numeric = typeof value === 'number'
        const format = numberFormat(previous)
        const backgroundColor = notes
          ? '#EAF3FF'
          : label
            ? '#E3F3F2'
            : '#FFFFFF'
        return {
          value,
          backgroundColor,
          fontSize: 10,
          wrap: true,
          alignVertical: 'top',
          bottomBorderColor: '#CADDDD',
          bottomBorderStyle: 'thin',
          textColor: notes ? '#174D95' : '#133744',
          ...(label && {fontWeight: 'bold'}),
          ...(numeric && {format}),
        }
      }),
    )
  })
  return {
    sheet: name,
    columns: widths.map((width) => ({width})),
    stickyRowsCount: 1,
    stickyColumnsCount: 1,
    // 행 배열로 작성할 때는 라이브러리가 표의 열 수를 추론할 수 없다.
    autoFilter:
      name !== '설계개요' && body.length > 0
        ? {
            from: {row: 1, column: 1},
            to: {row: body.length + 1, column: widths.length},
          }
        : false,
    orientation: 'landscape',
    data: [heading, ...body],
  }
}
