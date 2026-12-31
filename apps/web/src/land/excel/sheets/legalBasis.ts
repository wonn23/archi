import {reportTable, type ReportRow} from '@/land/excel/excelStyles'
import type {PreparedReport} from '@/land/excel/siteReport'
import type {ReviewSource} from '@archi/types'
import {lines} from '@/land/excel/excelFormats'
const sourceRow = (
  topic: string,
  source: Pick<
    ReviewSource,
    | 'sourceTitle'
    | 'sourceArticle'
    | 'sourceUrl'
    | 'effectiveFrom'
    | 'verificationStatus'
  >,
  summary: string,
): ReportRow => {
  const {
    sourceTitle,
    sourceArticle,
    sourceUrl,
    effectiveFrom,
    verificationStatus,
  } = source
  return [
    topic,
    sourceTitle,
    sourceArticle,
    effectiveFrom,
    verificationStatus,
    summary,
    sourceUrl,
  ]
}

export const legalBasisSheet = ({
  data,
  mixed,
  metrics,
  items,
  height,
}: PreparedReport) => {
  const basis: ReportRow[] = []
  for (const {title, item, failed} of items) {
    if (!item || failed) continue
    const {legalBasis} = item
    for (const source of legalBasis)
      basis.push(
        sourceRow(
          title,
          source,
          source.summary.join('\n') || source.sourceText,
        ),
      )
  }
  for (const {title, sources} of metrics) {
    for (const row of sources) {
      const {zoningDistrictName, law, decree, ordinance} = row
      const topic = title + ' · ' + zoningDistrictName
      basis.push([
        topic,
        law.title,
        law.article,
        '',
        '근거 법률',
        title + '의 근거 조문 · 적용 수치는 법규 검토 시트 참조',
        law.url,
      ])
      for (const source of [...decree, ...ordinance]) {
        basis.push(
          sourceRow(
            topic,
            source,
            lines(
              source.minPercent == null
                ? source.maxPercent + '%'
                : source.minPercent + '% ~ ' + source.maxPercent + '%',
              ...source.provisos.map((p) => p.sourceText || p.condition),
            ),
          ),
        )
      }
    }
  }
  for (const source of mixed?.basis ?? data?.mixedBasis ?? []) {
    basis.push([
      '복수 용도지역',
      source.sourceTitle,
      source.sourceArticle,
      '',
      '적용 조건',
      source.sourceText,
      source.sourceUrl,
    ])
  }
  const topic = '층수·높이'
  if (height.isSuccess) {
    const {laws, ordinanceArticles, collectedClauses} = height.data
    const articles = [...laws, ...ordinanceArticles]
    for (const article of articles) {
      basis.push([
        topic,
        article.title,
        article.article,
        '',
        article.storedAt ? '보관본 ' + article.storedAt : '관련 조문',
        lines(article.articleTitle, ...article.matchedBy),
        '',
      ])
    }
    for (const clause of collectedClauses) {
      basis.push([
        topic,
        clause.title,
        clause.article,
        clause.effectiveFrom,
        clause.verificationStatus,
        lines(clause.text, clause.note),
        clause.sourceUrl,
      ])
    }
  }
  return reportTable(
    '근거 조문',
    [26, 36, 23, 16, 22, 52, 40],
    [
      '검토 항목',
      '법령·조례명',
      '조문·별표',
      '시행일',
      '근거 상태',
      '기준과 단서',
      '원문 주소',
    ],
    basis,
  )
}
