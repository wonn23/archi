import type {LegalChange, LegalCheckFailure} from '@archi/types'
import {partition, sortBy, uniq} from 'lodash'

// 하루치 개정을 슬랙 메시지 하나로 만든다. NestJS에 의존하지 않는 순수 함수다

const MAX_CHANGES = 10
const MAX_RULES = 10
const MAX_ARTICLES = 10
const MAX_FAILURES = 10

export interface LegalChangeNotice {
  change: LegalChange
  /** 공포됐을 때 이미 알렸고, 시행일이 돼 다시 알리는 것인지 */
  isReminder: boolean
}

export interface SlackMessageInput {
  notices: readonly LegalChangeNotice[]
  failures: readonly LegalCheckFailure[]
  /** 확인한 법령·조례 수. 변경사항이 없는 날에 적는다 */
  checkedCount: number
  /** web 주소. 없으면 화면 링크를 넣지 않는다 */
  webUrl: string | null
}

/** 슬랙이 태그로 읽는 글자를 바꾼다. 법령 글에는 <개정 …>이 많아 그대로 보내면 글이 깨진다. */
export const escapeSlack = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const link = (url: string, label: string) => `<${escapeSlack(url)}|${label}>`

/** 앞에서부터 max개만 적고 나머지는 개수로 적는다. */
const limited = (items: readonly string[], max: number, unit: string) => ({
  shown: items.slice(0, max),
  rest: items.length > max ? [`외 ${items.length - max}${unit}`] : [],
})

/** 제7조제1항제2호 → 제7조. 규칙과 관계없는 변경은 조·별표까지만 적는다. 전부개정이면 바뀐 항·호가 수백 개다. */
const topArticle = (article: string): string =>
  /^제\d+조(?:의\d+)?/.exec(article)?.[0] ?? article

const articleNames = (articles: readonly string[]): string => {
  const {shown, rest} = limited(articles, MAX_ARTICLES, '개')
  return [...shown, ...rest].map(escapeSlack).join(', ')
}

const effectiveLabel = ({change, isReminder}: LegalChangeNotice): string => {
  const {effectiveFrom, isUpcoming, isAbolished} = change
  const event = isAbolished ? '폐지' : '시행'
  if (isReminder) {
    return `${effectiveFrom} ${event}됨, 아직 재확인하지 않음`
  }
  if (isUpcoming) return `${effectiveFrom} ${event} 예정`
  return `${effectiveFrom} ${isAbolished ? '폐지됨' : '시행'}`
}

const needsReview = ({rules, unlinkedRuleCount}: LegalChange): boolean =>
  rules.length > 0 || unlinkedRuleCount > 0

const toSection = (notice: LegalChangeNotice): string => {
  const {change} = notice
  const {documentName, localGovernmentName, articles, rules, sourceUrl} = change
  const {isAbolished} = change
  // 강원과 경남의 고성군처럼 이름이 같은 조례가 있어 시·도를 함께 적는다
  const region = localGovernmentName?.split(' ')[0]
  const title = `*${escapeSlack(documentName)}* (${[region, effectiveLabel(notice)].filter(Boolean).join(', ')})`
  // 조례 하나에 규칙이 수십 개라 폐지는 규칙을 하나씩 적지 않고 수만 적는다
  if (isAbolished) {
    const summary =
      rules.length > 0
        ? `연결된 규칙 ${rules.length}개를 확인해야 합니다`
        : '연결된 규칙 없음'
    return `${title}\n${summary} · ${link(sourceUrl, '원문 보기')}`
  }
  if (!needsReview(change)) {
    const names = articles.map(({article}) => article)
    return `${title}\n규칙과 관계없는 변경: ${names.length > 0 ? articleNames(uniq(names.map(topArticle))) : '조문 변경 없음(부칙 등)'} · ${link(sourceUrl, '원문 보기')}`
  }

  const ruleLines = rules.map(
    ({changedArticles, result, zoningDistrict, metric, maxPercent}) =>
      `• ${articleNames(changedArticles)} ${result === '삭제됨' ? '삭제' : '수정'} → ${zoningDistrict} ${metric}, 현재 규칙 ${maxPercent}%`,
  )
  const {shown, rest} = limited(ruleLines, MAX_RULES, '개 규칙')
  const related = new Set(rules.flatMap((rule) => rule.changedArticles))
  const others = articles
    .map(({article}) => article)
    .filter((article) => !related.has(article))
  return [
    title,
    ...shown,
    ...rest,
    ...(change.unlinkedRuleCount > 0
      ? [
          `• 조문과 연결되지 않아 자동으로 확인하지 못한 규칙 ${change.unlinkedRuleCount}개`,
        ]
      : []),
    ...(others.length > 0
      ? [`규칙과 관계없는 변경: ${articleNames(uniq(others.map(topArticle)))}`]
      : []),
    link(sourceUrl, '원문 보기'),
  ].join('\n')
}

const toHeader = (input: SlackMessageInput): string => {
  const {notices, failures, checkedCount} = input
  if (notices.length === 0 && failures.length === 0) {
    return `[ARCHI] 법령 변경사항 없음 (법령·조례 ${checkedCount}개 확인)`
  }
  if (notices.length === 0) {
    return `[ARCHI] 법령 개정 확인 실패 ${failures.length}건`
  }
  const ruleCount = uniq(
    notices.flatMap(({change}) => change.rules.map(({ruleId}) => ruleId)),
  ).length
  const [abolitions, revisions] = partition(
    notices,
    ({change}) => change.isAbolished,
  )
  const counts = [
    ...(revisions.length > 0 ? [`개정 ${revisions.length}건`] : []),
    ...(abolitions.length > 0 ? [`폐지 ${abolitions.length}건`] : []),
  ].join(', ')
  return `[ARCHI] 법령 ${counts}${ruleCount > 0 ? `, 재확인할 규칙 ${ruleCount}개` : ''}`
}

/** 알릴 것이 없는 날에도 확인이 정상으로 끝났음을 알 수 있게 변경사항 없음을 적는다. */
export const toSlackMessage = (input: SlackMessageInput): string => {
  const {notices, failures, webUrl} = input
  const ordered = sortBy(notices, [
    ({change}) => (change.rules.length > 0 ? 0 : needsReview(change) ? 1 : 2),
    ({change}) => change.effectiveFrom,
  ])
  const sections = limited(ordered.map(toSection), MAX_CHANGES, '건')
  const failed = limited(
    failures.map(
      ({target, reason}) => `${escapeSlack(target)} - ${escapeSlack(reason)}`,
    ),
    MAX_FAILURES,
    '건',
  )
  return [
    toHeader(input),
    ...sections.shown,
    ...sections.rest,
    ...(failures.length > 0
      ? [
          [
            '확인 실패:',
            ...[...failed.shown, ...failed.rest].map((line) => `• ${line}`),
          ].join('\n'),
        ]
      : []),
    ...(webUrl
      ? [
          link(
            `${webUrl.replace(/\/+$/, '')}/admin/legal-changes`,
            'ARCHI에서 확인',
          ),
        ]
      : []),
  ].join('\n\n')
}
