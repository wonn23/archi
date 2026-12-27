import {ordinanceSourceUrl} from '@/common/utils/law-source-url'
import {toList} from '@/common/utils/legal-blocks'
import type {
  OrdinanceAnnex,
  OrdinanceBody,
} from '@/legal/law-open-api/utils/ordinance-document'

const LAW_ORIGIN = 'https://www.law.go.kr'

// 조례의 별표 제목은 '별표_3_대지안의 공지', '대지안의 공지(별표 3)', '[별표 1-7]'처럼 제각각이다
const TITLE_NUMBER =
  /별표[\s_]*제?(\d+)(?:\s*의\s*(\d+))?(?:\s*[~-]\s*(?:별표\s*)?(\d+))?/

const annexNo = (no: string, branch?: string): string =>
  `별표 ${Number(no)}${Number(branch) ? `의${Number(branch)}` : ''}`

const titleOf = ({별표제목 = ''}: OrdinanceAnnex): string =>
  별표제목.normalize('NFKC')

const matchesTitle = (title: string, annex: string): boolean => {
  const [, no, branch, to] = TITLE_NUMBER.exec(title) ?? []
  if (!no) return false
  if (!to) return annexNo(no, branch) === annex
  // 여러 별표를 파일 하나로 묶은 것
  const target = Number(/^별표 (\d+)$/.exec(annex)?.[1])
  return Number(no) <= target && target <= Number(to)
}

/** 조례 본문에서 번호가 맞는 별표. 없으면 undefined */
export const findOrdinanceAnnex = (
  {별표}: OrdinanceBody,
  annex: string,
): OrdinanceAnnex | undefined => {
  const annexes = toList(별표?.별표단위).filter(
    (item) => !/^[^가-힣]*별지/.test(titleOf(item)),
  )
  // 모든 별표를 번호 없이 '별표', '별표 및 별지서식' 파일 하나로 묶은 조례도 있다
  const bundles = annexes.filter((item) => /^\D*별표\D*$/.test(titleOf(item)))
  return (
    annexes.find((item) => matchesTitle(titleOf(item), annex)) ??
    // 별표번호는 서식까지 센 순서라 제목과 다르기도 해, 제목에 번호가 없을 때만 쓴다
    annexes.find((item) => {
      const {별표구분, 별표번호, 별표가지번호} = item
      return (
        별표구분 === '별표' &&
        !/별표|\d/.test(titleOf(item)) &&
        annexNo(별표번호, 별표가지번호) === annex
      )
    }) ??
    (bundles.length === 1 ? bundles[0] : undefined)
  )
}

/** 조례 별표 하나의 본문을 보여 주는 법제처 화면 */
export const annexViewerUrl = (serialNo: string, annexKey: string): string =>
  `${LAW_ORIGIN}/LSW/ordinBylInfoPLinkR.do?bylSeq=${annexKey}&ordinSeq=${serialNo}&viewerPopYn=Y`

/** 별표를 찾지 못했을 때 보여 줄 조례 본문 화면 */
export const ordinancePageUrl = (title: string, serialNo?: string): string =>
  serialNo
    ? ordinanceSourceUrl(serialNo)
    : encodeURI(`${LAW_ORIGIN}/자치법규/`) + encodeURIComponent(title)
