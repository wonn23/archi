/** 토지이용규제 법령정보를 토지이음처럼 지역지구와 조문(조·별표·부칙) 단위로 묶는다. */
import type {LandUseLaw} from '@archi/types'
import {groupBy, uniqBy} from 'lodash'
import {
  lawAnnexUrl,
  lawArticleUrl,
  spaceProvisions,
} from '@/regulation-limits/lawLink'
import {isTextTable} from './lawText'

export interface LawArticle {
  key: string
  /** 법령명 또는 조례명. 응답에서 알 수 없으면 빈 문자열 */
  lawName: string
  /** 조문 번호와 제목(예: '제56조(개발행위의 허가)', '별표 5(…)', '부칙2(…)') */
  label: string
  isOrdinance: boolean
  /** 국가법령정보센터 주소. 법령명을 모르면 null */
  href: string | null
  /** 눌렀을 때 보여 줄 조문 내용 */
  lines: LandUseLaw[]
}

export interface LawZone {
  ucode: string
  uname: string
  articles: LawArticle[]
}

// 법령 코드: 법령 식별자(14자리) + 종류(1자리) + 번호(4자리) + '의N' 번호(2자리) + 항·호·목
const LAW_ID_LENGTH = 14
const ARTICLE_LENGTH = 21
const APPENDIX = '1'
const ADDENDUM = '2'

// 국가 법령의 식별자는 0으로, 조례의 식별자는 시군구·시도 코드로 시작한다.
const NATIONAL_LAW = /^00000/

// 법령명 뒤에 붙는 조문 번호. '별표 1 의2'처럼 띄어 오기도 한다.
const LOCATOR = /\s*(제\d+조(?:의\d+)?|별표\s*\d+(?:\s*의\s*\d+)?)$/

// 이보다 길면 별표 제목이 아니라 본문으로 본다.
const APPENDIX_TITLE_LIMIT = 100

/** '제83조(제목(괄호 포함)) 본문'에서 '(제목(괄호 포함))'을 꺼낸다. 없으면 빈 문자열. */
const articleTitle = (contents: string): string => {
  const start = /^제\d+조(?:의\d+)?\s*(?=\()/.exec(contents)?.[0].length
  if (start === undefined) return ''
  let depth = 0
  for (let index = start; index < contents.length; index += 1) {
    if (contents[index] === '(') depth += 1
    if (contents[index] === ')') depth -= 1
    if (depth === 0) return contents.slice(start, index + 1)
  }
  return ''
}

/** '[별표 5] <개정 …> 제목(제71조 관련)'에서 '(제목)'을 꺼낸다. 글자 그림 표로 오는 별표는 제목을 나눌 수 없어 빈 문자열. */
const appendixTitle = (contents: string): string => {
  if (isTextTable(contents)) return ''
  const title = contents
    .replace(/^\s*\[별표[^\]]*\]/, '')
    .replace(/<[^>]*>/g, '')
    .trim()
    .split('\n')[0]
    .replace(/\s*\([^()]*관련\)\s*$/, '')
    .trim()
  return title && title.length <= APPENDIX_TITLE_LIMIT ? `(${title})` : ''
}

/** 별표는 별표 본문 화면으로 보낸다. 조문으로 바로 가는 주소를 만들 수 없는 부칙은 법령 첫 화면으로 보낸다. */
const lawCenterUrl = (
  lawName: string,
  no: string,
  isOrdinance: boolean,
): string | null => {
  if (!lawName) return null
  const reference = {title: lawName, article: no, isOrdinance}
  const url = lawArticleUrl(reference) ?? lawAnnexUrl(reference)
  if (url) return url
  return `https://www.law.go.kr/${isOrdinance ? '자치법규' : '법령'}/${encodeURIComponent(lawName)}`
}

const lawIdOf = ({lawFullCd}: LandUseLaw): string =>
  lawFullCd.slice(0, LAW_ID_LENGTH)

const toArticle = (
  rows: LandUseLaw[],
  key: string,
  lawNames: Map<string, string>,
): LawArticle => {
  const [first] = rows
  const code = first.lawFullCd
  const kind = code[LAW_ID_LENGTH]
  const isOrdinance = !NATIONAL_LAW.test(code)
  const lawName = lawNames.get(lawIdOf(first)) ?? ''

  // 부칙은 법령명 없이 본문이 바로 온다.
  if (kind === ADDENDUM) {
    const no = `부칙${Number(code.slice(LAW_ID_LENGTH + 1, LAW_ID_LENGTH + 5)) || ''}`
    return {
      key,
      lawName,
      label: `${no}${articleTitle(first.lawContents)}`,
      isOrdinance,
      href: lawCenterUrl(lawName, no, isOrdinance),
      lines: rows,
    }
  }

  const heading = rows.find(({lawLevel}) => lawLevel === '0')?.lawContents ?? ''
  const contents =
    rows.find(({lawLevel}) => lawLevel === '1')?.lawContents ?? ''
  const no = LOCATOR.exec(heading)?.[1].replace(/\s/g, '') ?? ''
  const title =
    kind === APPENDIX ? appendixTitle(contents) : articleTitle(contents)
  return {
    key,
    lawName,
    // 번호를 읽지 못하면 받은 글을 그대로 보여 줘 조문이 빠져 보이지 않게 한다.
    label: no ? `${spaceProvisions(no)}${title}` : heading || contents,
    isOrdinance,
    href: lawCenterUrl(lawName, no, isOrdinance),
    lines: rows.filter(({lawLevel}) => lawLevel !== '0'),
  }
}

/** 받은 순서(토지e음 확인서 순서)를 그대로 두고 지역지구와 조문으로 묶는다. */
export const groupLandUseLaws = (laws: LandUseLaw[]): LawZone[] => {
  const lawNames = new Map(
    laws
      .filter(
        ({lawLevel, lawContents}) =>
          lawLevel === '0' && LOCATOR.test(lawContents),
      )
      .filter(({lawFullCd}) => lawFullCd[LAW_ID_LENGTH] !== ADDENDUM)
      .map((law) => [lawIdOf(law), law.lawContents.replace(LOCATOR, '')]),
  )
  const byZone = groupBy(laws, 'ucode')
  return uniqBy(laws, 'ucode').map(({ucode, uname}) => {
    const rows = byZone[ucode]
    const articleKey = ({lawFullCd}: LandUseLaw) =>
      lawFullCd.slice(0, ARTICLE_LENGTH)
    const byArticle = groupBy(rows, articleKey)
    return {
      ucode,
      uname,
      articles: uniqBy(rows, articleKey).map((law) => {
        const key = articleKey(law)
        return toArticle(byArticle[key], key, lawNames)
      }),
    }
  })
}
