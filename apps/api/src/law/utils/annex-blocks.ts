// 별표에서 읽은 글(마크다운과 HTML 표)을 표와 줄로 나눈다

export interface AnnexTable {
  /** 머리글 행. 없으면 빈 배열 */
  header: string[][]
  rows: AnnexRow[]
}

export interface AnnexRow {
  cells: string[]
  /** 위 행에서 이어진(병합된) 칸까지 채운 것. 앞 행 없이 이 행부터 읽을 때 쓴다 */
  filledCells: string[]
}

export type AnnexBlock = string | AnnexTable

interface Cell {
  text: string
  rowSpan: number
  colSpan: number
}

interface SpanningCell {
  text: string
  remainingRows: number
}

const TABLE_TAG = /<(\/?)table\b[^>]*>/gi
const TABLE_TOKEN = /<(\/?)(table|tr|th|td)\b([^>]*)>|<br\s*\/?>|[^<]+|</gi
// "<개정 2023. 3. 21.>" 같은 글이 있어 아는 태그만 지운다
const INLINE_TAG = /<\/?(?:u|b|i|em|strong|sub|sup|s|del|span)\b[^>]*>/gi
const PIPE_ROW = /^\s*\|.*\|\s*$/
const PIPE_SEPARATOR = /^\s*\|(?:\s*:?-{3,}:?\s*\|)+\s*$/

const cleanText = (text: string): string =>
  text
    .replace(INLINE_TAG, '')
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&')

const spanOf = (attributes: string, name: string): number =>
  Number(new RegExp(`${name}="?(\\d+)`, 'i').exec(attributes)?.[1] ?? 1)

// 표를 행과 칸으로 읽는다. 칸 안의 표는 글로 펴서 그 칸에 둔다
const readHtmlRows = (html: string): {cells: Cell[]; isHeader: boolean}[] => {
  const rows: {cells: Cell[]; isHeader: boolean}[] = []
  let depth = 0
  let cell: Cell | null = null
  for (const [token, slash, tag, attributes = ''] of html.matchAll(
    TABLE_TOKEN,
  )) {
    const isClosing = slash === '/'
    const tagName = tag?.toLowerCase()
    if (tagName === 'table') {
      depth += isClosing ? -1 : 1
      continue
    }
    const isInnerTable = depth > 1
    if (tagName && isInnerTable) {
      if (cell && isClosing) cell.text += tagName === 'tr' ? '\n' : ' '
      continue
    }
    if (tagName === 'tr') {
      if (!isClosing) rows.push({cells: [], isHeader: false})
      continue
    }
    if (tagName) {
      if (isClosing) {
        cell = null
        continue
      }
      cell = {
        text: '',
        rowSpan: spanOf(attributes, 'rowspan'),
        colSpan: spanOf(attributes, 'colspan'),
      }
      const row = rows.at(-1)
      row?.cells.push(cell)
      if (row && tagName === 'th') row.isHeader = true
      continue
    }
    if (cell) cell.text += /^<br/i.test(token) ? '\n' : token
  }
  return rows
}

const toTable = (html: string): AnnexTable => {
  const spanning = new Map<number, SpanningCell>()
  const table: AnnexTable = {header: [], rows: []}
  for (const {cells, isHeader} of readHtmlRows(html)) {
    const row: AnnexRow = {cells: [], filledCells: []}
    const push = (text: string, filled: string) => {
      row.cells.push(text)
      row.filledCells.push(filled)
    }
    const pushSpanning = () => {
      for (;;) {
        const column = row.cells.length
        const above = spanning.get(column)
        if (!above) return
        push('', above.text)
        above.remainingRows -= 1
        if (above.remainingRows === 0) spanning.delete(column)
      }
    }
    for (const {text, rowSpan, colSpan} of cells) {
      pushSpanning()
      const cleaned = cleanText(text).trim()
      for (let index = 0; index < colSpan; index++) {
        // 가로로 합친 칸은 첫 칸에만 글을 둔다
        const value = index === 0 ? cleaned : ''
        const column = row.cells.length
        push(value, value)
        if (rowSpan > 1) {
          spanning.set(column, {text: value, remainingRows: rowSpan - 1})
        }
      }
    }
    pushSpanning()
    const isLeadingHeader = isHeader && table.rows.length === 0
    if (isLeadingHeader) table.header.push(row.filledCells)
    else table.rows.push(row)
  }
  return table
}

const toPipeCells = (line: string): string[] =>
  line
    .trim()
    .slice(1, -1)
    .split(/(?<!\\)\|/)
    .map((cell) =>
      cleanText(
        cell.replace(/<br\s*\/?>/gi, '\n').replaceAll('\\|', '|'),
      ).trim(),
    )

// 마크다운 표와 줄로 나눈다
const toLineBlocks = (text: string): AnnexBlock[] => {
  const blocks: AnnexBlock[] = []
  const lines = text.split('\n')
  let table: AnnexTable | null = null
  for (const [index, line] of lines.entries()) {
    const isRow = PIPE_ROW.test(line)
    const isHeader = isRow && PIPE_SEPARATOR.test(lines[index + 1] ?? '')
    if (isHeader) {
      table = {header: [toPipeCells(line)], rows: []}
      blocks.push(table)
      continue
    }
    if (table && PIPE_SEPARATOR.test(line)) continue
    if (table && isRow) {
      const cells = toPipeCells(line)
      table.rows.push({cells, filledCells: cells})
      continue
    }
    table = null
    const cleaned = cleanText(line.replace(/^#+\s+/, '')).trim()
    if (cleaned) blocks.push(cleaned)
  }
  return blocks
}

export const toAnnexBlocks = (text: string): AnnexBlock[] => {
  const blocks: AnnexBlock[] = []
  let depth = 0
  let start = 0
  for (const match of text.matchAll(TABLE_TAG)) {
    const isClosing = match[1] === '/'
    if (!isClosing) {
      if (depth === 0) {
        blocks.push(...toLineBlocks(text.slice(start, match.index)))
        start = match.index
      }
      depth += 1
      continue
    }
    if (depth === 0) continue
    depth -= 1
    if (depth > 0) continue
    const end = match.index + match[0].length
    blocks.push(toTable(text.slice(start, end)))
    start = end
  }
  return [...blocks, ...toLineBlocks(text.slice(start))]
}
