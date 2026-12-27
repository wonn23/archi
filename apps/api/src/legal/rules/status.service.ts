import {createHash} from 'node:crypto'
import {Injectable} from '@nestjs/common'
import {DataSource} from 'typeorm'
import type {
  LegalReviewRequest,
  LegalRuleStatus,
  RuleCandidate,
  RuleChange,
} from '@archi/types'
import {phase, reasonsFor, withheld} from './policy'

interface Stamp {
  generation: number
  token: string
  checked: string
}
const stamp = `SELECT generation,token||coalesce((SELECT string_agg(id::text||linked::text,',' ORDER BY id) FROM stage.limit_status),'') token,
 clock_timestamp() checked FROM stage.stamp`
const candidatesSql = `SELECT r.id::int "ruleId",t.id::int "sourceId",r.revision::int,r.status,r.engine,t.metric,
 t."zoningDistrict" zone,t."conditionFlag" condition,
 jsonb_agg(jsonb_build_object('role',d.role,'path',f.path,'title',e.title,'serial',e.serial,
 'effective',e.effective,'digest',f.digest) ORDER BY d.role,f.id) grounds
 FROM stage.local_limit t JOIN ledger.rule r ON r.id=t.rule_id AND r.source_id=t.id
 JOIN stage.limit_status v ON v.id=t.id AND v.rule_id=r.id AND v.linked
 JOIN stage.seal s ON s.rule_id=r.id
 JOIN ledger.dependency d ON d.rule_id=r.id JOIN ledger.fragment f ON f.id=d.fragment_id
 JOIN ledger.edition e ON f.edition_id=e.id
 WHERE r.status='검수대기' AND t."zoningDistrict"=$1 AND t."effectiveFrom"<=$2::date
 AND (t."effectiveTo" IS NULL OR t."effectiveTo">$2::date)
 AND r.expression->'input'=(to_jsonb(t)-'rule_id'-'source_table'-'fragment_id')
 GROUP BY r.id,t.id,t.metric,t."zoningDistrict",t."conditionFlag"
 HAVING bool_and(d.expected_digest=f.digest AND NOT f.deleted AND e.effective<=$2::date)
 AND count(*) FILTER(WHERE d.role='직접')=1 AND count(*) FILTER(WHERE d.role='산정')=2
 AND count(*) FILTER(WHERE d.role='별표주석')=1 AND count(*) FILTER(WHERE d.locator LIKE '전국 %')=1
 ORDER BY t.id`
@Injectable()
export class RuleStatusService {
  private cache = new Map<string, LegalRuleStatus>()
  constructor(private readonly db: DataSource) {}
  async read(input: LegalReviewRequest): Promise<LegalRuleStatus> {
    return this.snapshot(input).catch(() =>
      withheld('세대·승인·보류 상태를 확인할 수 없습니다.'),
    )
  }
  private async snapshot(input: LegalReviewRequest) {
    const {asOf, eventDate, jurisdiction, zones} = input
    const key = createHash('sha256').update(JSON.stringify(input)).digest('hex')
    const first = await this.db.transaction('REPEATABLE READ', async (tx) => {
      const [start]: Stamp[] = await tx.query(stamp)
      if (!start) return
      const cacheKey = key + start.token
      const hit = this.cache.get(cacheKey)
      if (hit) return {start, result: hit}
      const zone = zones?.[0]?.normalize('NFC').trim()
      const name =
        zone === 'A'
          ? '제1종일반주거지역'
          : zone === 'B'
            ? '제2종일반주거지역'
            : zone
      const candidates: RuleCandidate[] =
        jurisdiction === '5670000' && zones?.length === 1 && asOf
          ? await tx.query(candidatesSql, [name, asOf])
          : []
      const changes: RuleChange[] = await tx.query(
        `SELECT change_key "changeKey",title,old_serial "previousSerial",
    new_serial serial,"effectiveDate"::text effective,epoch::int,scope FROM stage.compatible_change
    WHERE cleared IS NULL AND (scope='전체' OR area=$1) ORDER BY "effectiveDate",change_key`,
        [jurisdiction],
      )
      for (const c of changes) c.phase = phase(c.effective, asOf, eventDate)
      const reasons = reasonsFor(input, candidates)
      if (changes.some((c) => c.phase !== '시행예정'))
        reasons.push('관련 개정의 적용 시기와 경과조치 재검수가 필요합니다.')
      const result = {
        ...withheld(''),
        generationId: start.generation,
        reasons,
        candidates,
        changes,
        nextCheck:
          '직접 검색으로 조문·별표와 부칙을 확인하고 해당 버전의 건축사 검수 기록을 확인해 주세요.',
      }
      if (this.cache.size >= 64) this.cache.clear()
      this.cache.set(cacheKey, result)
      return {start, result}
    })
    if (!first)
      return withheld('검증된 검색 세대와 항목 버전이 일치하지 않습니다.')
    // 캐시도 최초 트랜잭션과 별개의 최신 읽기를 거친다.
    const [end]: Stamp[] = await this.db.query(stamp)
    if (!end || end.token !== first.start.token)
      return withheld('조회 중 세대·규칙 또는 보류 상태가 변경됐습니다.')
    return {
      ...structuredClone(first.result),
      checkedAt: new Date(end.checked).toISOString(),
    }
  }
}
