import type {LawProvision} from '@/law/law-query.service'
import {type AnnexTable, toAnnexBlocks} from './annex-blocks'
import type {EmbedTarget} from './embed-target'
import {isReadFromFile, type ParsedAnnex} from './parsed-annex'

/** provision_chunk 한 행이 될 조각. 임베딩과 모델 이름은 다음 단계에서 붙인다 */
export interface ChunkDraft {
  textId: string
  /** 조문이나 별표의 자리. 예: 제2조, 별표 1의2 */
  path: string
  /** 같은 글(textId) 안에서의 순서. 0부터 */
  seq: number
  content: string
  /** 별표를 읽을 때 남은 문제. 조문이면 비어 있다 */
  issues: string[]
}

/** 조각 하나의 최대 글자 수. 법 이름과 반복하는 머리글까지 센다. 임베딩 모델을 바꾸면 이 값을 함께 본다 */
export const MAX_CHUNK_LENGTH = 1000

// 조각마다 되풀이하는 글(항의 앞 문장, 표 머리글)이 이보다 길면 줄이거나 첫 조각에만 둔다
const MAX_REPEATED_LENGTH = 300
// 병합된 칸의 글이 이보다 짧으면 이어진 행마다 적는다
const MAX_MERGED_CELL_LENGTH = 50

/** 더 나누지 않고 조각에 담는 글 */
interface Unit {
  text: string
  /** 이 글이 조각의 첫 글일 때 앞에 되풀이할 글. 항의 앞 문장이나 표의 머리글이다 */
  context: string[]
  /** 조각의 첫 글일 때 text 대신 쓸 글 */
  firstText?: string
}

// 줄, 문장, 쉼표, 띄어쓰기 순서로 나눈다. 앞의 것으로 충분히 짧아지면 뒤의 것은 쓰지 않는다
const BOUNDARIES = [/\n+/, /(?<=[.;。])\s+/, /(?<=,)\s+/, /\s+/]

const splitText = (
  text: string,
  maxLength: number,
  boundaries = BOUNDARIES,
): string[] => {
  const trimmed = text.trim()
  const [boundary, ...rest] = boundaries
  if (trimmed.length <= maxLength || !boundary) return trimmed ? [trimmed] : []
  const joiner = boundary === BOUNDARIES[0] ? '\n' : ' '
  const parts: string[] = []
  for (const piece of trimmed.split(boundary)) {
    for (const part of splitText(piece, maxLength, rest)) {
      const last = parts.at(-1)
      const joined = last === undefined ? part : `${last}${joiner}${part}`
      const isJoinable = last !== undefined && joined.length <= maxLength
      if (isJoinable) parts[parts.length - 1] = joined
      else parts.push(part)
    }
  }
  return parts
}

// 되풀이할 앞 문장. 가까운 항·호부터 담고, 길면 첫 문장까지만 담는다
const toContext = (parents: string[]): string[] => {
  const context: string[] = []
  let remaining = MAX_REPEATED_LENGTH
  for (const parent of parents.toReversed()) {
    const [text = ''] = splitText(parent, remaining)
    const isFitting = text !== '' && text.length <= remaining
    if (!isFitting) break
    context.unshift(text)
    remaining -= text.length
  }
  return context
}

// "제1항제2호"는 "제1항"의 아래지만 "제1호의2"는 "제1호"의 아래가 아니다
const isUnder = (path: string, parentPath: string): boolean =>
  path.startsWith(parentPath) &&
  /^(?:제\d|[가-힣]목)/.test(path.slice(parentPath.length))

const toArticleUnits = (provision: LawProvision): Unit[] => {
  const {body, items} = provision
  const [firstItem] = items
  const headEnd = firstItem ? body.indexOf(firstItem.text) : -1
  if (headEnd === -1) return [{text: body, context: []}]
  const head = body.slice(0, headEnd).trim()
  const units: Unit[] = [{text: head, context: []}]
  for (const [index, {path, text}] of items.entries()) {
    const parents = items
      .slice(0, index)
      .filter((item) => isUnder(path, item.path))
      .map((item) => item.text)
    const isTopItem = path.startsWith('제') && parents.length === 0
    // 항 없이 호만 있는 조는 "다음 각 호" 문장이 조 앞머리에 있다
    const isUnderHead = isTopItem && !/^제\d+항/.test(path)
    const context = isUnderHead ? [head] : parents
    units.push({text, context: toContext(context)})
  }
  // 마지막 항 뒤에 남은 글. 조례에는 같은 번호의 옛 조문이 이어 붙어 있기도 하다
  const lastText = items.at(-1)?.text ?? ''
  const tail = body.slice(body.lastIndexOf(lastText) + lastText.length).trim()
  return [...units, {text: tail, context: []}]
}

const toRowText = (cells: string[]): string =>
  `| ${cells.map((cell) => cell.replace(/\s*\n\s*/g, ' ')).join(' | ')} |`

const toTableUnits = (table: AnnexTable, maxLength: number): Unit[] => {
  const {header, rows} = table
  const headerTexts = header.map(toRowText)
  const units: Unit[] = []
  const isShortHeader = headerTexts.join('\n').length <= MAX_REPEATED_LENGTH
  const context = isShortHeader ? headerTexts : []
  const lastHeader = header.at(-1) ?? []
  const allRows = [
    ...header.map((cells) => ({cells, filledCells: cells, isHeader: true})),
    ...rows.map((row) => ({...row, isHeader: false})),
  ]
  for (const {cells, filledCells, isHeader} of allRows) {
    const isLayout = cells.length === 1
    if (isLayout) {
      // 글 상자로 쓴 한 칸짜리 표
      units.push({text: cells[0] ?? '', context: []})
      continue
    }
    const text = toRowText(
      cells.map((cell, column) => {
        const filled = filledCells[column] ?? ''
        return filled.length <= MAX_MERGED_CELL_LENGTH ? filled : cell
      }),
    )
    const rowContext = isHeader ? [] : context
    const firstText = toRowText(filledCells)
    const contextLength = rowContext.join('\n').length
    if (firstText.length + contextLength < maxLength) {
      units.push({text, context: rowContext, firstText})
      continue
    }
    // 한 행이 조각보다 길면 칸마다 머리글을 붙여 나누고, 짧은 첫 칸으로 어느 행인지 알린다
    const [rowName = ''] = filledCells
    const label = rowName.length <= MAX_MERGED_CELL_LENGTH ? rowName : ''
    for (const [column, cell] of cells.entries()) {
      if (!cell) continue
      const name = isHeader ? '' : (lastHeader[column] ?? '')
      const isShortName = name !== '' && name.length <= MAX_MERGED_CELL_LENGTH
      const names = [label, isShortName ? name : '']
        .filter((value) => value !== '' && value !== cell)
        .map((value) => value.replace(/\s*\n\s*/g, ' '))
      units.push({
        text: cell,
        context: names.length > 0 ? [names.join(' - ')] : [],
      })
    }
  }
  return units
}

const toAnnexUnits = (text: string, maxLength: number): Unit[] =>
  toAnnexBlocks(text).flatMap((block) =>
    typeof block === 'string'
      ? [{text: block, context: []}]
      : toTableUnits(block, maxLength),
  )

// 조각에 담을 수 없게 긴 글만 문장 경계에서 나눈다
const splitUnit = (unit: Unit, maxLength: number): Unit[] => {
  const {text, context} = unit
  const contextLength = context.reduce((sum, line) => sum + line.length + 1, 0)
  const available = maxLength - contextLength
  if (text.length <= available) return [unit]
  return splitText(text, available).map((part) => ({text: part, context}))
}

// 앞에서부터 담다가 넘치면 새 조각을 시작한다
const packUnits = (units: Unit[], maxLength: number): string[] => {
  const chunks: string[] = []
  let current = ''
  for (const unit of units.flatMap((item) => splitUnit(item, maxLength))) {
    const {text, context, firstText = text} = unit
    if (text === '') continue
    const joined = `${current}\n${text}`
    const isFitting = current !== '' && joined.length <= maxLength
    if (isFitting) {
      current = joined
      continue
    }
    if (current !== '') chunks.push(current)
    current = [...context, firstText].join('\n')
  }
  return current === '' ? chunks : [...chunks, current]
}

const toHeading = (lawName: string, path: string, title: string): string => {
  const name = title.replace(/\s+/g, ' ').trim()
  const hasPath = name.replace(/\s/g, '').includes(path.replace(/\s/g, ''))
  return [lawName, hasPath ? '' : path, name].filter(Boolean).join(' ')
}

const toChunks = (
  lawName: string,
  source: Pick<ParsedAnnex, 'textId' | 'path' | 'title' | 'issues'>,
  toUnits: (maxLength: number) => Unit[],
): ChunkDraft[] => {
  const {textId, path, title, issues} = source
  const heading = toHeading(lawName, path, title)
  const maxLength = MAX_CHUNK_LENGTH - heading.length - 1
  return packUnits(toUnits(maxLength), maxLength).map((text, seq) => ({
    textId,
    path,
    seq,
    content: `${heading}\n${text}`,
    issues,
  }))
}

/** 조문 하나를 조각으로 나눈다. 짧은 조는 통째로 두고, 길면 항·호·목 경계에서 나눈다 */
export const chunkArticle = (
  lawName: string,
  provision: LawProvision,
): ChunkDraft[] =>
  toChunks(lawName, {...provision, issues: []}, () => toArticleUnits(provision))

/** 파싱한 별표 하나를 조각으로 나눈다. 표는 행 경계에서 나누고 조각마다 머리글을 되풀이한다. 읽지 못한 별표는 조각이 없다 */
export const chunkAnnex = (
  lawName: string,
  annex: ParsedAnnex,
): ChunkDraft[] => {
  const {text} = annex
  if (text === null) return []
  return toChunks(lawName, annex, (maxLength) => toAnnexUnits(text, maxLength))
}

/**
 * 청킹: 조회한 법의 조문과 parseAnnexes로 읽은 별표를 임베딩할 조각으로 나눈다. 읽지 못한 별표(text가 null)는 빠진다.
 */
export const chunkProvisions = (
  target: EmbedTarget,
  annexes: ParsedAnnex[],
): ChunkDraft[] => {
  const {law, provisions} = target
  const articles = provisions.filter((provision) => !isReadFromFile(provision))
  return [
    ...articles.flatMap((article) => chunkArticle(law.name, article)),
    ...annexes.flatMap((annex) => chunkAnnex(law.name, annex)),
  ]
}
