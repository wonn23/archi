import {reportTable, type ReportRow} from '@/land/excel/excelStyles'
import type {PreparedReport} from '@/land/excel/siteReport'
import type {ReportItem} from '@/land/excel/siteReport'
import {lines, area, draftNote} from '@/land/excel/excelFormats'
import {referenceText} from '@/regulation-limits/limitPresentation'
import {applicabilityStatus} from '@/review/reviewStatus'
export const legalReviewSheet = ({
  data,
  mixed,
  metrics,
  items,
  height,
}: PreparedReport) => {
  const checks: ReportRow[] = []
  const addItem = ({title, item, failed, missing}: ReportItem) => {
    if (!item || failed) {
      const needsInput = missing.length > 0
      checks.push([
        title,
        failed ? '조회 실패' : needsInput ? '입력 필요' : '확인 필요',
        '',
        needsInput ? missing.join(' · ') : '대지 검토에서 다시 확인하세요.',
        '',
      ])
      return
    }
    const {
      applicability,
      headline,
      conclusions,
      calculation,
      districtPlan,
      judgments,
      reasons,
      notices,
      usesDraftRules,
    } = item
    const status = applicabilityStatus[applicability]
    const result = lines(headline, ...conclusions, calculation)
    const cases = judgments.map(({question, cases, reference}) =>
      lines(
        question,
        ...cases.map(({label, result, applicability}) =>
          [label, applicabilityStatus[applicability], result].join(' · '),
        ),
        reference,
      ),
    )
    checks.push([
      title,
      lines(status, draftNote(usesDraftRules)),
      result,
      lines(...reasons, ...cases, districtPlan?.message, ...notices),
      '',
    ])
  }
  const [buildingUse, ...others] = items
  addItem(buildingUse)
  for (const {
    title,
    status,
    sources,
    verification,
    reasons,
    weighted,
    weightedMaximum,
    maximum,
    limit,
    planRateText: planRate,
    margin,
    zoneRates,
    review,
  } of metrics) {
    const note = lines(
      ...sources
        .filter((row) => row.isReferenceOnly)
        .map((row) => row.zoningDistrictName + ' · ' + referenceText(row)),
      ...reasons,
      ...(data?.siteReasons ?? []),
      ...(data?.siteNotes ?? []),
      ...(mixed?.reasons ?? []),
    )
    const max = area(weighted ? weightedMaximum : maximum)
    const result = lines(
      limit,
      max && '상한 ' + max,
      planRate && '계획 ' + planRate,
      margin,
    )
    checks.push([
      title,
      lines(status, verification),
      zoneRates ? '용도지역별로 각각 확인' : result,
      note,
      '',
    ])
    for (const {name, rate, maximum} of zoneRates ?? []) {
      const part = mixed?.parts.find((p) => p.zoningDistrictName === name)
      const planRow = review?.rows.find((r) => r.name === name)
      const value = rate == null ? '상한 확인 필요' : rate + '%'
      const upper = area(maximum)
      const planned = area(planRow?.planSqm)
      checks.push([
        title + ' · ' + name,
        '지역별 참고',
        lines(
          value,
          upper && '상한 ' + upper,
          planned ? '계획 ' + planned : '계획 면적 확인 필요',
        ),
        lines(
          part?.areaSqm && '추정 대지면적 ' + area(part.areaSqm),
          planRow?.marginSqm != null
            ? '상한 − 계획 ' + area(planRow.marginSqm)
            : '',
        ),
        '',
      ])
    }
  }
  others.forEach(addItem)
  const topic = '층수·높이'
  if (height.isSuccess) {
    const {
      laws,
      ordinanceArticles,
      collectedClauses,
      failures,
      notes,
      usesDraftRules,
    } = height.data
    const articles = [...laws, ...ordinanceArticles]
    const hasFailures = failures.length > 0
    checks.push([
      topic,
      lines(hasFailures ? '일부 누락' : '직접 판단', draftNote(usesDraftRules)),
      `관련 조문 ${articles.length + collectedClauses.length}건 · 허용 층수와 높이는 별도 확인`,
      lines(...failures, ...notes),
      '',
    ])
  } else
    checks.push([
      topic,
      height.isError ? '조회 실패' : '확인 필요',
      '',
      '관련 조문을 다시 확인하세요.',
      '',
    ])
  return reportTable(
    '법규 검토',
    [25, 23, 40, 52, 26],
    [
      '검토 항목',
      '검토 상태',
      '계획 · 기준 · 산식',
      '적용 조건과 추가 확인 사항',
      '검토 의견 (직접 작성)',
    ],
    checks,
    true,
  )
}
