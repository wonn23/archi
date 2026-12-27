import {chunk, omit, pick} from 'lodash'
import {IsNull, type EntityManager, type EntityTarget} from 'typeorm'
import {Rule, type RuleType} from '@/legal/rules/entities/rule.entity'
import {RULE_FIELDS, type RuleDetail} from '@/legal/rules/utils/flat-rule'

/** 규칙 시드 한 건. 공통 정보와 종류별 값이 한 객체에 있다 */
export type RuleSeed = Pick<
  Rule,
  | 'authorityLevel'
  | 'jurisdiction'
  | 'itemKey'
  | 'sourceTitle'
  | 'sourceArticle'
  | 'sourceUrl'
  | 'effectiveFrom'
  | 'verificationStatus'
  | 'extractedBy'
> & {effectiveTo?: string | null}

// PostgreSQL은 쿼리 하나에 파라미터를 65,535개까지만 받으므로 나눠 넣는다.
const INSERT_CHUNK_SIZE = 1000

type VersionKey = Pick<RuleSeed, 'jurisdiction' | 'effectiveFrom' | 'itemKey'>

const versionKey = (rule: VersionKey) => {
  const {jurisdiction, effectiveFrom, itemKey} = rule
  return [jurisdiction, effectiveFrom, itemKey].join('|')
}

/** 아직 없는 규칙(종류·지역·시행일·itemKey가 새로운 것)만 rule과 값 테이블에 넣고 넣은 수를 준다. */
export const insertRules = async <T extends RuleDetail>(
  manager: EntityManager,
  target: EntityTarget<T>,
  ruleType: RuleType,
  seeds: readonly RuleSeed[],
): Promise<number> => {
  const stored = await manager.find(Rule, {
    select: {id: true, jurisdiction: true, effectiveFrom: true, itemKey: true},
    where: {ruleType},
  })
  const storedKeys = new Set(stored.map(versionKey))
  const added = seeds.filter((seed) => !storedKeys.has(versionKey(seed)))
  for (const part of chunk(added, INSERT_CHUNK_SIZE)) {
    const {identifiers} = await manager.insert(
      Rule,
      part.map((seed) => ({...pick(seed, RULE_FIELDS), ruleType})),
    )
    await manager
      .createQueryBuilder()
      .insert()
      .into(target)
      .values(
        part.map((seed, index) => ({
          ...omit(seed, RULE_FIELDS),
          ruleId: identifiers[index]!.id,
        })) as never,
      )
      .execute()
  }
  return added.length
}

/** 종료일이 비어 있는 규칙에 시드의 종료일을 채운다. 검증 상태 등 다른 값은 건드리지 않는다. */
export const closeRules = async (
  manager: EntityManager,
  ruleType: RuleType,
  seeds: readonly RuleSeed[],
): Promise<void> => {
  for (const seed of seeds) {
    const {jurisdiction, effectiveFrom, itemKey, effectiveTo} = seed
    if (!effectiveTo) continue
    await manager.update(
      Rule,
      {ruleType, jurisdiction, effectiveFrom, itemKey, effectiveTo: IsNull()},
      {effectiveTo},
    )
  }
}
