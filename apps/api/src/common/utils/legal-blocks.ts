import type {LegalBlock, LegalSupplement} from '@archi/types'
import {castArray, flattenDeep} from 'lodash'

// 법제처 본문(법령·자치법규 공통)을 화면에 보여 줄 덩어리로 나누는 도구

const LAW_ORIGIN = 'https://www.law.go.kr'

// 글자 그림 표에 쓰는 상자 문자(U+2500–U+257F)
const BOX_DRAWING = /[─-╿]/

const IMAGE_TAG = /<img\b([^>]*)>(?:([\s\S]*?)<\/img>)?/g

// 한 건이면 객체로, 없으면 빠진 채로 오는 목록을 배열로 맞춘다
export const toList = <T>(value: T | T[] | undefined | null | ''): T[] =>
  value ? castArray(value as T | T[]) : []

// 줄 단위로 나뉘어 중첩 배열로 오는 글을 한 문자열로 잇는다
export const toText = (value: unknown): string =>
  flattenDeep([value ?? ''])
    .map((line) => String(line).trimEnd())
    .join('\n')

// 법제처 파일 주소를 https 절대 주소로 바꾼다. 법제처 주소가 아니면 null
export const toLawFileUrl = (path: string | undefined): string | null => {
  if (!path?.trim()) return null
  const url = new URL(path.trim(), LAW_ORIGIN)
  url.protocol = 'https:'
  // 행정규칙 첨부파일은 www 없는 주소로 온다
  if (url.hostname === 'law.go.kr') url.hostname = 'www.law.go.kr'
  return url.origin === LAW_ORIGIN ? url.href : null
}

// <img id="16828214">처럼 주소 없이 파일 번호만 오기도 한다
const toImageUrl = (attributes: string): string | null => {
  const src = /\bsrc="([^"]+)"/.exec(attributes)?.[1]
  if (src) return toLawFileUrl(src.replaceAll('&amp;', '&'))
  const id = /\bid="(\d+)"/.exec(attributes)?.[1]
  return id ? toLawFileUrl(`/LSW/flDownload.do?flSeq=${id}`) : null
}

const toTextBlocks = (text: string, depth: number): LegalBlock[] => {
  // 첫 줄의 들여쓰기는 글자 그림 표의 칸이므로 앞뒤 빈 줄만 뺀다
  const trimmed = text.replace(/^(?:[^\S\n]*\n)+/, '').trimEnd()
  return trimmed ? [{depth, text: trimmed, imageUrl: null}] : []
}

// 글 속의 그림을 따로 떼어 낸다. 그림과 같은 내용의 글자 그림 표가 태그 안에 함께 오면 글을 쓴다
export const splitImages = (text: string, depth = 0): LegalBlock[] => {
  const blocks: LegalBlock[] = []
  let index = 0
  for (const match of text.matchAll(IMAGE_TAG)) {
    const [tag, attributes, inner = ''] = match
    blocks.push(...toTextBlocks(text.slice(index, match.index), depth))
    index = match.index + tag.length
    const imageUrl = toImageUrl(attributes)
    if (inner.trim()) blocks.push(...toTextBlocks(inner, depth))
    else if (imageUrl) blocks.push({depth, text: null, imageUrl})
  }
  blocks.push(...toTextBlocks(text.slice(index), depth))
  return blocks
}

// 글자 그림 표만 고정폭으로 그리도록 앞뒤의 보통 글과 나눈다
export const splitTables = (blocks: LegalBlock[]): LegalBlock[] =>
  blocks.flatMap((block) => {
    const {text, depth} = block
    if (!text || !BOX_DRAWING.test(text)) return [block]
    const groups: {isTable: boolean; lines: string[]}[] = []
    for (const line of text.split('\n')) {
      const isTable = BOX_DRAWING.test(line)
      const last = groups.at(-1)
      if (last?.isTable === isTable) last.lines.push(line)
      else groups.push({isTable, lines: [line]})
    }
    return groups.flatMap(({lines}) => toTextBlocks(lines.join('\n'), depth))
  })

// 조문 속 글을 덩어리로 나눈다
export const toBlocks = (value: unknown, depth = 0): LegalBlock[] =>
  splitTables(splitImages(toText(value), depth))

// 줄 앞의 번호와 깊이(항 0, 호 1, 목 2, 그 아래 3)
const MARKERS: readonly [RegExp, number][] = [
  [/^[①-⑳㉑-㉟㊱-㊿]/, 0],
  [/^\d+(?:의\d+)?\.(?!\d)/, 1],
  [/^[가나다라마바사아자차카타파하]\.(?!\d)/, 2],
  [/^\d+\)/, 3],
]

// 줄 앞의 번호와 그 깊이. 번호가 없으면 null
export const findMarker = (
  line: string,
): {marker: string; depth: number} | null => {
  const trimmed = line.trim()
  for (const [pattern, depth] of MARKERS) {
    const marker = pattern.exec(trimmed)?.[0]
    if (marker) return {marker, depth}
  }
  return null
}

// 항·호·목 구분 없이 줄글로 오는 조문(자치법규)을 줄 앞의 번호로 나눠 들여쓴다
export const toMarkedBlocks = (text: string): LegalBlock[] => {
  const groups: {depth: number; lines: string[]}[] = []
  for (const line of text.split('\n')) {
    const depth = findMarker(line)?.depth
    const last = groups.at(-1)
    if (last && depth === undefined) last.lines.push(line)
    else groups.push({depth: depth ?? 0, lines: [line.trimStart()]})
  }
  return groups.flatMap(({depth, lines}) => toBlocks(lines, depth))
}

// 부칙의 앞머리 '부칙 <제21413호,2026.2.27>'을 제목으로 떼어 낸다
export const toSupplement = (key: string, value: unknown): LegalSupplement => {
  const text = toText(value).trim()
  const title = /^부\s*칙\s*(?:<[^>]*>)?(?:\s*\([^)]*\))?/.exec(text)?.[0] ?? ''
  return {
    key,
    title: title.trim() || '부칙',
    blocks: toBlocks(text.slice(title.length).trim()),
  }
}

// 조 번호와 가지번호로 '제2조의2'를 만든다
export const toArticleNumber = (no: string, branch?: string): string =>
  `제${Number(no)}조${Number(branch) ? `의${Number(branch)}` : ''}`

// 본문 앞의 '제2조의2(제목)'을 뗀다. 번호와 제목은 따로 보여 준다
export const stripArticleHeader = (
  text: string,
  number: string,
  title: string,
): string => {
  const trimmed = text.trimStart()
  const header = [`${number}(${title})`, `${number} (${title})`, number].find(
    (prefix) => trimmed.startsWith(prefix),
  )
  return header ? trimmed.slice(header.length).trimStart() : trimmed
}
