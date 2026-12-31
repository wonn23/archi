import {isSameAnnexNumber} from '@/common/utils/annex-number'
import {toAnnexBlocks} from './annex-blocks'
import {removeRevisionMarks, toContentHash} from './content-hash'
import {isDeletedProvision} from './deleted-provision'
import {IMAGE_MARK} from './parse-annex-file'
import {DELETED_HASH, type ProvisionContent} from './provision-draft'

// '[별표 1~24]'처럼 별표 여러 개를 파일 하나로 올린 조례의 글을 별표마다 나눈다

/** 묶음 파일에서 잘라 낸 별표 하나 */
export interface AnnexSection {
  path: string
  /** 별표 제목 줄부터 다음 별표 앞까지의 글. 표는 마크다운이나 HTML 표다 */
  text: string
}

interface NumberedSection extends AnnexSection {
  order: number
}

// '[별표 1]', '【별표 22의2】', '〔별표 1)', '■ 강릉시 도시계획 조례 [별표 2]'. 줄 가운데의 '별표 1 제3호'는 인용이다
const HEADING =
  /^(?:■[^[\]【】〔〕]{0,40})?[[［【〔〈<]\s*별\s*표\s*제?\s*(\d+)\s*호?\s*(?:(의|-)\s*(\d+)\s*)?[\]］】〕〉>)）]/
// 괄호 없이 번호만 적은 줄
const BARE_HEADING = /^별\s*표\s*(\d+)(?:\s*(의|-)\s*(\d+))?$/
const FORM_HEADING = /^[[［【〔〈<]\s*별\s*지/
const NUMBERED_PATH = /^별표 \d+(?:(?:의|-)\d+)?$/

const TABLE_LINE = /^\s*(?:\||<table\b)/i
// 제목이 아니라 본문이 시작되는 줄. '1. ', '가. ', '※', 선, 그림
const BODY_LINE = /^(?:\d+\s*[.)]|[가-힣]\s*[.)]|[※○•·━─\-*]|\[그림)/
const OPEN_MARK = /[<〈＜(（][^>〉＞)）]*$/
// 별표의 이름이 아직 나오지 않은 제목. '신설', '(별표 18 관련)', 겹쳐 적은 닫는 괄호 '〉'
const NAMELESS_TITLE = /^(?:신설|개정|\([^)]*\)|[>〉＞])?$/
// 다음 줄로 이어지는 제목. '주택호수 등에 따른'
const UNFINISHED_TITLE = /(?:따른|관한|위한|\s및)$/
// 줄 끝에 적은 '삭제 <2019.11.8.>'에서 개정 표시를 뗀 것
const DELETED_END = /(?:^|\s)삭\s*제$/
// 번호, 이름, 삭제 표시가 한 줄씩인 별표의 줄 수
const MAX_DELETED_LINES = 3
const MAX_TITLE_LENGTH = 150

// kordoc은 원문의 별표(*)를 '\*'로 적으므로 역슬래시가 없는 것은 꾸밈이다. 수식($…$)의 별표는 남긴다
const withoutEmphasis = (line: string): string => {
  const plain = line.replaceAll('**', '')
  const hasFormula = plain.includes('$')
  return hasFormula
    ? plain
    : plain.replace(/(?<!\\)\*([^*\n]+)(?<!\\)\*/g, '$1')
}

const withoutEscapes = (text: string): string =>
  text.replace(/\\([[\]<>~|*`&])/g, '$1')

const cleanLine = (line: string): string =>
  withoutEscapes(
    withoutEmphasis(line.trim().replace(/^#+\s+/, '')).replace(
      /<\/?(?:u|b|i|strong|em|span)\b[^>]*>/gi,
      '',
    ),
  ).trim()

const countOf = (line: string, pattern: RegExp): number =>
  line.match(pattern)?.length ?? 0

/**
 * 묶음 파일의 글을 별표마다 나눈다. 별표 사이에 낀 별지 서식과 첫 별표 앞의 글은 버린다.
 * 별표가 하나뿐이거나 번호가 차례대로 커지지 않으면 잘못 나눌 수 있어 빈 배열을 준다.
 */
export const splitAnnexText = (text: string): AnnexSection[] => {
  const sections: NumberedSection[] = []
  let lines: string[] = []
  let current: NumberedSection | null = null
  let tableDepth = 0
  const close = () => {
    if (current) current.text = [current.text, ...lines].join('\n').trim()
    lines = []
  }
  for (const line of text.split('\n')) {
    const isInTable = tableDepth > 0 || TABLE_LINE.test(line)
    tableDepth += countOf(line, /<table\b/gi) - countOf(line, /<\/table>/gi)
    const cleaned = isInTable ? '' : cleanLine(line)
    const match = HEADING.exec(cleaned) ?? BARE_HEADING.exec(cleaned)
    if (match) {
      close()
      const [, no, joiner = '', branch] = match
      const order = Number(no) * 1000 + Number(branch ?? 0)
      const last = sections.at(-1)
      // 같은 번호가 이어서 또 나오면 한 별표다(대전 주차장 조례의 별표 4)
      const isSame = last?.order === order
      if (isSame) {
        current = last
      } else {
        const suffix = branch ? `${joiner}${Number(branch)}` : ''
        current = {path: `별표 ${Number(no)}${suffix}`, text: '', order}
        sections.push(current)
      }
    } else if (FORM_HEADING.test(cleaned)) {
      close()
      current = null
    }
    lines.push(line)
  }
  close()
  const isAscending = sections.every(
    ({order}, index) => index === 0 || order > sections[index - 1]!.order,
  )
  if (sections.length < 2 || !isAscending) return []
  return sections.map((section) => ({path: section.path, text: section.text}))
}

/**
 * 묶음 파일의 글에서 그 별표의 글만 고른다. 묶음이 아니면 글을 그대로 준다.
 * 묶음에 그 별표의 제목이 없으면(제목까지 스캔 그림인 김제시 주차장 조례 별표 3) 저장한 본문을 주고, 본문도 없으면 글을 그대로 준다
 */
export const pickAnnexText = (
  text: string,
  path: string,
  body = '',
): string => {
  const sections = splitAnnexText(text)
  const own = sections.find((section) => isSameAnnexNumber(section.path, path))
  const hasOnlyBody = sections.length > 0 && !own && body !== ''
  return own?.text ?? (hasOnlyBody ? body : text)
}

// 번호 뒤에 이어지는 제목. 개정 표시만 있거나 표시가 다음 줄로 이어지면 아래 줄까지 읽는다
const readTitle = (text: string): string => {
  const [first = '', ...rest] = text.split('\n')
  const heading = cleanLine(first)
  const match = HEADING.exec(heading) ?? BARE_HEADING.exec(heading)
  let title = heading.slice(match?.[0].length ?? 0).trim()
  for (const line of rest) {
    const isOpen = OPEN_MARK.test(title)
    const name = removeRevisionMarks(title).trim()
    const isNameless = NAMELESS_TITLE.test(name)
    const isUnfinished = UNFINISHED_TITLE.test(name)
    if (!isOpen && !isNameless && !isUnfinished) break
    const cleaned = cleanLine(line)
    // 이어지는 개정 표시는 '2021. 12. 31.'처럼 본문의 번호로 시작하는 것 같아 보인다
    const isBody = !isOpen && BODY_LINE.test(cleaned)
    if (isBody || TABLE_LINE.test(line)) break
    title = `${title} ${cleaned}`.trim()
  }
  return title
}

// 화면과 개정 비교에 쓰는 글. 표는 칸을 ' | '로 잇는다
const toPlainText = (text: string): string =>
  toAnnexBlocks(text)
    .flatMap((block) => {
      if (typeof block === 'string') return [cleanLine(block)]
      const {header, rows} = block
      return [...header, ...rows.map(({cells}) => cells)].map((cells) =>
        cells
          .map((cell) => withoutEscapes(cell).replace(/\s*\n\s*/g, ' '))
          .filter(Boolean)
          .join(' | '),
      )
    })
    .filter(Boolean)
    .join('\n')

/** 글의 첫 줄에 적힌 별표 번호의 자리. 별표 제목이 아니면 null */
export const readAnnexPath = (text: string): string | null => {
  const heading = cleanLine(text.trimStart().split('\n')[0] ?? '')
  const match = HEADING.exec(heading) ?? BARE_HEADING.exec(heading)
  if (!match) return null
  const [, no, joiner = '', branch] = match
  return `별표 ${Number(no)}${branch ? `${joiner}${Number(branch)}` : ''}`
}

// 이름을 둔 채 끝에 적은 '삭제 <2019.11.8.>' 줄. 본문이 남아 있으면 삭제된 별표가 아니므로 빈 글을 준다
const findDeletedLine = (text: string): string => {
  const lines = text.split('\n').map(cleanLine).filter(Boolean)
  const last = lines.at(-1) ?? ''
  const name = removeRevisionMarks(last).trim()
  const isMarked = name !== last && DELETED_END.test(name)
  const hasContent =
    lines.length > MAX_DELETED_LINES ||
    lines.slice(1).some((line) => BODY_LINE.test(line) || TABLE_LINE.test(line))
  return isMarked && !hasContent ? last : ''
}

/** 자른 글이나 파일 하나의 글을 저장할 값으로 바꾼다 */
export const toSectionContent = (
  {path, text}: AnnexSection,
  files: ProvisionContent['files'],
): ProvisionContent => {
  const rawTitle = readTitle(text)
  const label = `[${path}]`
  // '신설 <2014.11.25.> 삭제 <2024.5.17.>'처럼 신설 표시 뒤에 삭제를 적기도 한다
  const markless = rawTitle.replace(/^신설(?![가-힣])\s*/, '')
  const isDeletedTitle = isDeletedProvision({
    kind: '별표',
    path,
    title: `${label} ${removeRevisionMarks(markless).trim() === '삭제' ? '삭제' : rawTitle}`,
    text,
  })
  const deletedLine = findDeletedLine(text)
  if (isDeletedTitle || deletedLine) {
    const isInTitle = isDeletedTitle || deletedLine.endsWith(rawTitle)
    const title = `${label} ${rawTitle}${isInTitle ? '' : ` ${deletedLine}`}`
    return {
      path,
      title,
      body: '',
      items: [],
      files: [],
      contentHash: DELETED_HASH,
    }
  }
  const name = removeRevisionMarks(markless)
    .replace(/^\s*[>〉＞]/, '')
    .replace(/\s+/g, ' ')
    .trim()
  const title = name.length > MAX_TITLE_LENGTH ? '' : name
  const body = toPlainText(text)
  // 그림은 글로 견줄 수 없어, 그림이 든 별표는 묶음 파일이 바뀌면 바뀐 것으로 본다
  const hasImage = text.includes(IMAGE_MARK)
  const hashes = hasImage ? files.map(({sha256}) => sha256) : []
  return {
    path,
    title: `${label} ${title}`.trim(),
    body,
    items: [],
    files,
    contentHash: toContentHash([body, ...hashes].join('\n')),
  }
}

/**
 * 묶음 파일 하나로 저장할 별표를 별표마다의 글로 나눈다. 파일은 모두 같은 묶음 파일을 가리킨다.
 * otherPaths는 같은 버전에 따로 올라온 별표다. 그 별표는 제 파일이 있으므로 묶음에서 꺼내지 않는다.
 * 묶음이 아니거나 나눌 수 없으면 content를 그대로 담은 배열을 준다.
 */
export const splitBundledContent = (
  content: ProvisionContent,
  text: string,
  otherPaths: readonly string[],
): ProvisionContent[] => {
  const {path, files} = content
  const sections = splitAnnexText(text)
  const hasOwn = sections.some((section) =>
    isSameAnnexNumber(section.path, path),
  )
  // 별표 하나의 자리인데 그 번호가 파일에 없으면 번호를 잘못 읽었을 수 있다
  const isMismatched = NUMBERED_PATH.test(path) && !hasOwn
  if (sections.length === 0 || isMismatched) return [content]
  const own = sections.filter(
    (section) =>
      !otherPaths.some((other) => isSameAnnexNumber(section.path, other)),
  )
  if (own.length === 0) return [content]
  return own.map((section) =>
    toSectionContent(
      isSameAnnexNumber(section.path, path) ? {...section, path} : section,
      files,
    ),
  )
}

/** 차례에서 빠진 별표 번호. 제목을 읽지 못해 앞 별표에 붙었을 수 있어 사람이 볼 수 있게 알린다 */
export const findSkippedNumbers = (paths: readonly string[]): number[] => {
  const numbers = paths.map((path) => Number(/\d+/.exec(path)?.[0]))
  const [first = 0] = numbers
  const last = numbers.at(-1) ?? 0
  return Array.from(
    {length: Math.max(0, last - first)},
    (_, index) => first + index,
  ).filter((number) => !numbers.includes(number))
}
