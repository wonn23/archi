import {omit} from 'lodash'
import {createHash} from 'node:crypto'
import type {IndividualReview, IndividualReviewStatus} from '@archi/types'
import {In, type EntityManager} from 'typeorm'
import {RuleReview} from '@/rule/entities/rule-review.entity'
import type {CurrentRule} from '@/rule/rule-query.service'
import {ProvisionText} from '@/law/entities/provision-text.entity'

const MIN_KEY_BYTES = 32

/**
 * 개별 검수는 RULE_REVIEW_ENABLED=true이고 32바이트 이상의 RULE_REVIEW_KEY가 있을 때만 켠다.
 * 하나라도 빠지면 묶음 전체를 확인하는 방식으로 동작한다.
 */
export const reviewEnabled = (env: NodeJS.ProcessEnv = process.env) => {
  const {RULE_REVIEW_ENABLED: setting, RULE_REVIEW_KEY: key = ''} = env
  const hasValidKey = Buffer.byteLength(key) >= MIN_KEY_BYTES
  return setting === 'true' && hasValidKey
}

export const emptyCounts = (): Record<IndividualReviewStatus, number> => ({
  초안: 0,
  확인: 0,
  판단보류: 0,
  수정필요: 0,
  재검토필요: 0,
  폐기: 0,
})

export const reviewSnapshot = (row: CurrentRule) => {
  const {
    rule,
    regionCode,
    currentBasisIds,
    sourceTitle,
    path,
    sourceUrl,
    promulgationNo,
    effectiveFrom,
    revision,
  } = row
  const {id, ruleSetId, provisionId, itemKey, conditions, result, quote} = rule
  return {
    id,
    ruleSetId,
    provisionId,
    itemKey,
    conditions,
    result,
    quote,
    regionCode,
    sourceTitle,
    path,
    sourceUrl,
    promulgationNo,
    effectiveFrom,
    currentBasisIds,
    revision: revision.result,
  }
}

const compact = (text: string) => text.replace(/\s/g, '')

// 별표의 목은 인용문 앞의 목 기호와 그 기호를 포함하는 상위 호를 함께 찾는다.
const matchesSubitem = (
  body: string,
  position: number,
  expected: string,
  letter: string,
) => {
  let offset = 0
  let number = ''
  let mark = ''
  for (const line of body.split(/\r?\n/)) {
    const value = compact(line)
    const item = value.match(/^(\d+(?:의\d+)?)[.)](?!\d)/)
    if (item) {
      number = item[1]
      mark = ''
    }
    const subitem = value.match(/^([가-힣])[.)]/)
    if (subitem) mark = subitem[1]
    offset += value.length
    const reached = offset > position
    if (reached) return number === expected && mark === letter
  }
  return false
}

// 검수자가 연 화면과 같은 규칙·근거인지 확인한다. 시행 예정본은 현행 판단에 섞지 않는다.
export const reviewState = (
  row: CurrentRule,
  saved: RuleReview | undefined,
  texts: Map<string, ProvisionText>,
  duplicate = false,
): IndividualReview => {
  const {currentBasisIds: basisIds, pendingBasisIds, rule, revision} = row
  const documents = basisIds.map((id) => texts.get(id))
  const token = createHash('sha256')
    .update(
      JSON.stringify([
        // 다른 조항만 바뀌어도 공포번호와 판본 URL은 달라진다. 이력에는 보존하고 관련 근거만 비교한다.
        omit(reviewSnapshot(row), [
          'sourceUrl',
          'promulgationNo',
          'effectiveFrom',
        ]),
        documents.map((text) => [text?.contentHash, text?.body]),
      ]),
    )
    .digest('hex')
  const quote = compact(rule.quote)
  const own = documents.find((text) => text?.provisionId === rule.provisionId)
  const body = compact(own?.body ?? '')
  const missing =
    !quote || !body || documents.some((text) => !text?.body?.trim())
  const changed = revision.result !== '변경없음'
  // 같은 조에 동일 수치의 다른 호가 있을 수 있으므로 발췌 시작 번호도 대조한다.
  const expected =
    rule.itemKey?.match(/연번\s*(\d+)/)?.[1] ??
    rule.itemKey?.match(/제(\d+(?:의\d+)?)호/)?.[1]
  const actual = quote.match(/^(?:제(\d+(?:의\d+)?)호|(\d+(?:의\d+)?)[.)])/)
  // 발췌에서 번호를 뺐다면 원문에서 해당 발췌 바로 앞에 붙은 번호만 인정한다.
  const position = body.indexOf(quote)
  const prefix = body.slice(0, Math.max(position, 0))
  const preceding = prefix.match(/(?:제(\d+(?:의\d+)?)호|(\d+(?:의\d+)?)[.)])$/)
  const located = actual ?? preceding
  const letter = rule.itemKey?.match(/호\s*([가-힣])목/)?.[1]
  const wrongItem =
    !!expected &&
    (letter
      ? !matchesSubitem(own?.body ?? '', position, expected, letter)
      : expected !== (located?.[1] ?? located?.[2]))
  const found = body.includes(quote)
  const ambiguous = found && body.indexOf(quote) !== body.lastIndexOf(quote)
  const blockedReason = duplicate
    ? '같은 관할과 근거에 동일 규칙이 있습니다. 대표 규칙을 확인하세요.'
    : changed
      ? '현행 근거와 등록 판본이 다르거나 대조할 수 없습니다. 법령 개정 내역을 확인하세요.'
      : missing
        ? '조문 본문 또는 발췌가 없습니다. 공식 원본을 확보하세요.'
        : wrongItem
          ? '규칙의 호 번호 또는 연번을 원문 위치와 대조할 수 없습니다.'
          : !found
            ? '대조할 조문에서 발췌문을 찾지 못했습니다. 원문 위치를 확인하세요.'
            : ambiguous
              ? '동일한 발췌문이 여러 곳에 있습니다. 근거 위치를 확정하세요.'
              : null
  const stale =
    saved?.status === '확인' &&
    (saved.token !== token || blockedReason !== null)
  return {
    status: stale ? '재검토필요' : (saved?.status ?? '초안'),
    version: saved?.version ?? 0,
    token,
    checkedBy: saved?.checkedBy ?? null,
    checkedAt: saved?.checkedAt?.toISOString() ?? null,
    reason: stale
      ? '검수 이후 규칙 또는 근거가 변경되었습니다.'
      : (saved?.reason ?? null),
    basisIds,
    blockedReason,
    pendingBasisIds,
  }
}

export const attachReviewStates = async (
  manager: EntityManager,
  rows: CurrentRule[],
): Promise<IndividualReview[]> => {
  const empty = rows.length === 0
  if (empty) return []
  const ids = rows.map(({rule}) => rule.id)
  const textIds = [
    ...new Set(rows.flatMap(({currentBasisIds}) => currentBasisIds)),
  ]
  const records = await manager.findBy(RuleReview, {ruleId: In(ids)})
  const texts = await manager.find(ProvisionText, {
    select: {id: true, body: true, provisionId: true, contentHash: true},
    where: {id: In(textIds)},
  })
  const byRule = new Map(records.map((record) => [record.ruleId, record]))
  const byText = new Map(texts.map((text) => [text.id, text]))
  // 다른 묶음의 동일 규칙은 대표 관계가 확정되기 전까지 양쪽의 확인을 막는다.
  const copies = await manager.query<{id: string}[]>(
    `
    SELECT r.id FROM rule r JOIN rule_set s ON s.id=r.rule_set_id
    WHERE r.id=ANY($1::bigint[]) AND EXISTS (
      SELECT 1 FROM rule other JOIN rule_set os ON os.id=other.rule_set_id
      WHERE other.id<>r.id AND other.provision_id=r.provision_id
        AND os.type=s.type AND os.region_code=s.region_code AND os.status IN ('초안','확인')
        AND other.item_key=r.item_key AND other.conditions=r.conditions
        AND other.result=r.result AND other.quote=r.quote
        AND EXISTS (
          SELECT 1 FROM rule_set_basis b JOIN rule_set_basis ob ON ob.text_id=b.text_id
          JOIN provision_text t ON t.id=b.text_id
          WHERE b.rule_set_id=s.id AND ob.rule_set_id=os.id AND t.provision_id=r.provision_id
        )
    )`,
    [ids],
  )
  const duplicateIds = new Set(copies.map(({id}) => id))
  return rows.map((row) =>
    reviewState(
      row,
      byRule.get(row.rule.id),
      byText,
      duplicateIds.has(row.rule.id),
    ),
  )
}
