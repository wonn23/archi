import {findMarker, stripArticleHeader} from '@/common/utils/legal-blocks'
import {sortBy} from 'lodash'

export type ProvisionKind =
  '장' | '절' | '조' | '항' | '호' | '목' | '별표' | '서식' | '부칙'

interface ProvisionText {
  kind: ProvisionKind
  /** 버전 안의 위치(예: 제84조제1항제4호, 별표 24) */
  path: string
  title: string | null
  text: string
}

const OPEN = String.raw`<\[(〈〔＜［（`
const CLOSE = String.raw`>\])〉〕＞］）`
// "<개정 2019.12.23.>", "(삭제 2015.3.16.)", "[본항신설 2010.12.31.]"
const MARK = new RegExp(`[${OPEN}]([^${OPEN}${CLOSE}]*)[${CLOSE}]`, 'g')
// 표시에 적힌 삭제·신설과 그 날짜. "단서삭제"처럼 일부만 지운 표시는 세지 않는다
const MARK_VERB =
  /(?<![가-힣]\s*)(?:본?\s*[조항호목]\s*)?(삭\s*제|신\s*설)(?![가-힣])[^가-힣\d]*(?:((?:19|20)\d{2})\D{1,3}(\d{1,2})\D{1,3}(\d{1,2}))?/g

// 번호 뒤에 묶음으로 이어지는 조. "제8조부터 제10조까지 삭제", "제17조, 제18조(삭제 2014.10.1)"
const ARTICLE_RANGE =
  /^(?:\s*(?:부터|내지|[~∼～]|및|와|과|[,ㆍ·])?\s*제\s*\d+\s*조(?:\s*의\s*\d+)?(?:\s*까지)?)+/
// "1.~ 12. 삭제", "가. ~ 다. 삭제"
const ITEM_RANGE = /^\s*[~∼～]\s*(?:\d+(?:\s*의\s*\d+)?|[가-힣])\s*\./
const HEADING = /^제\s*\d+\s*[장절](?:\s*의\s*\d+)?/
const ANNEX_HEADER =
  /^[^가-힣]*별표[\s_]*(?:제?\s*\d+(?:\s*의\s*\d+)?(?:\s*[~∼～]\s*\d+)?)?[^가-힣<(〈＜（]*/

// 번호와 제목을 뗀 글. 별표는 글이 비어 있기도 해 제목으로 본다
const bodyOf = ({kind, path, title, text}: ProvisionText): string => {
  if (kind === '별표') {
    return (title ?? '')
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replace(ANNEX_HEADER, '')
  }
  const trimmed = text.trim()
  if (kind === '장' || kind === '절') return trimmed.replace(HEADING, '')
  if (kind === '조') {
    // "제40조(삭제 2020.6.10.)"은 삭제 표시가 제목으로 온다
    const isDeletedTitle = /^삭\s*제/.test(title ?? '')
    const header = isDeletedTitle ? '' : (title ?? '')
    return stripArticleHeader(trimmed, path, header).replace(ARTICLE_RANGE, '')
  }
  // findMarker는 "거."부터의 목을 번호로 읽지 못한다
  const marker =
    findMarker(trimmed)?.marker ?? /^[가-힣]\s*\./.exec(trimmed)?.[0] ?? ''
  return trimmed.slice(marker.length).replace(ITEM_RANGE, '')
}

// "[종전 제84조는 제81조의3으로 이동(2016.10.31.)]"처럼 겹친 표시는 안쪽부터 뺀다
const withoutMarks = (body: string): string => {
  const next = body.replace(MARK, '')
  return next === body ? body : withoutMarks(next)
}

// 표시에 적힌 삭제와 신설 가운데 나중 것이 삭제인지. 삭제한 번호를 다시 신설하기도 하고, 적은 순서가 날짜 순서와 다르기도 하다
const isDeletedByMarks = (body: string): boolean => {
  const events = [...body.matchAll(MARK)].flatMap(([, inside]) =>
    [...inside!.matchAll(MARK_VERB)].map(([, verb, year, month, day]) => ({
      isDeletion: verb!.startsWith('삭'),
      date: year
        ? [year, month!.padStart(2, '0'), day!.padStart(2, '0')].join('-')
        : null,
    })),
  )
  const ordered = events.every(({date}) => date !== null)
    ? sortBy(events, 'date')
    : events
  return ordered.at(-1)?.isDeletion ?? false
}

/** 번호와 제목, 개정 표시를 떼면 삭제했다는 말만 남는지. 서식과 부칙은 보지 않는다. */
export const isDeletedProvision = (provision: ProvisionText): boolean => {
  const {kind} = provision
  if (kind === '서식' || kind === '부칙') return false
  const body = bodyOf(provision)
  const rest = withoutMarks(body).replace(/[^가-힣A-Za-z]/g, '')
  if (/^(?:삭제)+$/.test(rest)) return true
  // 장·절·별표는 제목을 남긴 채 "<삭제 2014.12.31>"만 붙이기도 한다
  const isTitleOnly = kind === '장' || kind === '절' || kind === '별표'
  return (rest === '' || isTitleOnly) && isDeletedByMarks(body)
}
