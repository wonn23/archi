import type {
  LegalChange,
  LegalChangeRule,
  LegalCheckFailure,
} from '@archi/types'
import {groupBy, partition, sortBy, uniq} from 'lodash'

// 하루치 개정을 슬랙 메시지 하나로 만든다. NestJS에 의존하지 않는 순수 함수다

const MAX_CHANGES = 10
const MAX_REGIONS = 5
const MAX_ARTICLES = 10
const MAX_FAILURES = 10
const MAX_UNEMBEDDED_LAWS = 10

export interface LegalChangeNotice {
  change: LegalChange
  /** 공포됐을 때 이미 알렸고, 시행일이 돼 다시 알리는 것인지 */
  isReminder: boolean
}

/** 처음 확인할 때 이미 저장돼 있던 개정. 하나씩 알리면 한꺼번에 쏟아져 건수와 규칙에 걸린 것만 적는다 */
export interface BaselineSummary {
  changeCount: number
  articleCount: number
  /** 재확인할 규칙이 있는 개정 */
  changes: readonly LegalChange[]
}

export interface SlackMessageInput {
  notices: readonly LegalChangeNotice[]
  /** 처음 확인한 날에만 있다 */
  baseline?: BaselineSummary | null
  failures: readonly LegalCheckFailure[]
  /** 자동으로 채운 뒤에도 시행 중인 글의 일부에 임베딩이 없어 질문 검색에서 빠지는 법의 이름 */
  unembeddedLaws?: readonly string[]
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

const listed = (
  items: readonly string[],
  max: number,
  unit: string,
): string => {
  const {shown, rest} = limited(items, max, unit)
  return [...shown, ...rest].map(escapeSlack).join(', ')
}

const effectiveLabel = ({change, isReminder}: LegalChangeNotice): string => {
  const {effectiveFrom, isUpcoming, isAbolished} = change
  const event = isAbolished ? '폐지' : '시행'
  if (isReminder) return `${effectiveFrom} ${event}됨, 아직 재확인하지 않음`
  if (isUpcoming) return `${effectiveFrom} ${event} 예정`
  return `${effectiveFrom} ${isAbolished ? '폐지됨' : '시행'}`
}

/** 법령 하나에 전국의 규칙 묶음이 걸릴 수 있어 종류마다 지역을 모아 적는다. */
const toRuleLines = (rules: readonly LegalChangeRule[]): string[] =>
  Object.values(
    groupBy(rules, ({type, changedArticles}) =>
      [type, ...changedArticles].join('|'),
    ),
  ).map((group) => {
    const {type, changedArticles} = group[0]!
    const isIndirect = group.every(({result}) => result === '연계변경')
    const regions = listed(
      group.map(({jurisdiction}) => jurisdiction),
      MAX_REGIONS,
      '곳',
    )
    const articles = listed(changedArticles, MAX_ARTICLES, '개')
    return `• 재확인할 규칙: ${type}(${regions}) ← ${articles}${isIndirect ? ' (연계 조문)' : ''}`
  })

const toSection = (notice: LegalChangeNotice): string => {
  const {change} = notice
  const {documentName, previousName, localGovernmentName} = change
  const {promulgatedDate, articles, rules, isAbolished, sourceUrl} = change
  // 강원과 경남의 고성군처럼 이름이 같은 조례가 있어 시·도를 함께 적는다
  const region = localGovernmentName?.split(' ')[0]
  const details = [
    region,
    `${promulgatedDate} 공포`,
    effectiveLabel(notice),
  ].filter(Boolean)
  const kinds = groupBy(articles, 'kind')
  const articleLines = (['추가', '수정', '삭제'] as const).flatMap((kind) => {
    const names = (kinds[kind] ?? []).map(({article}) => article)
    const label = {추가: '신설', 수정: '변경', 삭제: '삭제'}[kind]
    return names.length > 0
      ? [`• ${label}: ${listed(names, MAX_ARTICLES, '개')}`]
      : []
  })
  const emptyLine = isAbolished
    ? '• 대신 적용할 규정이 있는지 확인하세요'
    : '• 조문 변경 없음(부칙 등)'
  return [
    `*${escapeSlack(documentName)}* (${details.join(', ')})`,
    ...(previousName ? [`• 이름 변경: ${escapeSlack(previousName)}에서`] : []),
    ...(articleLines.length > 0 ? articleLines : [emptyLine]),
    ...toRuleLines(rules),
    link(sourceUrl, '원문 보기'),
  ].join('\n')
}

const toBaselineSection = (baseline: BaselineSummary): string => {
  const {changeCount, articleCount, changes} = baseline
  const lines = sortBy(changes, 'effectiveFrom').map((change) => {
    const {documentName, effectiveFrom, rules, sourceUrl} = change
    const types = Object.entries(groupBy(rules, 'type')).map(
      ([type, group]) => `${type} ${group.length}개`,
    )
    const articles = uniq(rules.flatMap((rule) => rule.changedArticles))
    return `• ${link(sourceUrl, escapeSlack(documentName))} ${effectiveFrom}: ${listed(articles, MAX_ARTICLES, '개')} → ${types.join(', ')}`
  })
  const {shown, rest} = limited(lines, MAX_CHANGES, '건')
  return [
    `*처음 확인* 이미 저장돼 있던 개정 ${changeCount}건(바뀐 조문 ${articleCount}개)을 기록했습니다. 앞으로 새로 나온 개정부터 하나씩 알립니다.`,
    ...(lines.length > 0
      ? [`규칙에 걸린 개정 ${lines.length}건:`, ...shown, ...rest]
      : ['규칙에 걸린 개정은 없습니다.']),
  ].join('\n')
}

const toUnembeddedSection = (names: readonly string[]): string =>
  [
    `*임베딩을 채우지 못한 법 ${names.length}개* ${listed(names, MAX_UNEMBEDDED_LAWS, '개')}`,
    "바뀐 조문이 법규 질문 검색에서 빠져 있습니다. 다음 확인 때 다시 채웁니다. 읽지 못하는 별표 파일은 7일까지만 다시 시도하고, 그 뒤에는 embed:laws '법 이름'으로 채워야 합니다. 며칠 이어지면 서버 로그에서 이유를 확인하세요.",
  ].join('\n')

const toHeader = (input: SlackMessageInput): string => {
  const {notices, failures, baseline} = input
  const hasNotices = notices.length > 0
  const hasFailures = failures.length > 0
  if (!hasNotices && baseline) return '[ARCHI] 법령 개정 확인 시작'
  if (!hasNotices && !hasFailures) return '[ARCHI] 법령 임베딩 실패'
  if (!hasNotices) {
    return `[ARCHI] 법령 개정 확인 실패 ${failures.length}건`
  }
  const ruleSetCount = uniq(
    notices.flatMap(({change}) => change.rules.map((rule) => rule.ruleSetId)),
  ).length
  const [abolitions, revisions] = partition(
    notices,
    ({change}) => change.isAbolished,
  )
  const counts = [
    ...(revisions.length > 0 ? [`개정 ${revisions.length}건`] : []),
    ...(abolitions.length > 0 ? [`폐지 ${abolitions.length}건`] : []),
  ].join(', ')
  return `[ARCHI] 법령 ${counts}${ruleSetCount > 0 ? `, 재확인할 규칙 묶음 ${ruleSetCount}개` : ''}`
}

/** 알릴 개정도 실패도 임베딩할 법도 없으면 null. 그런 날에는 보내지 않는다. */
export const toSlackMessage = (input: SlackMessageInput): string | null => {
  const {notices, baseline, failures, unembeddedLaws = [], webUrl} = input
  const hasUnembedded = unembeddedLaws.length > 0
  const isEmpty =
    notices.length === 0 && failures.length === 0 && !baseline && !hasUnembedded
  if (isEmpty) return null
  const ordered = sortBy(notices, [
    ({change}) => (change.rules.length > 0 ? 0 : 1),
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
    ...(baseline ? [toBaselineSection(baseline)] : []),
    ...(failures.length > 0
      ? [
          [
            '확인 실패:',
            ...[...failed.shown, ...failed.rest].map((line) => `• ${line}`),
          ].join('\n'),
        ]
      : []),
    ...(hasUnembedded ? [toUnembeddedSection(unembeddedLaws)] : []),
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
