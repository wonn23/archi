import type {DataSource} from 'typeorm'
import type {ReviewRole, ReviewTopic} from '@archi/types'

export interface Topic {
  code: string
  label: string
  version: number
  support: ReviewTopic['support']
  reason: string
  inputs: string[]
  question: string
  hold: string
  mapping: Record<ReviewRole, string[]>
}
export interface Reference {
  ref: string
  title?: string
  serial?: string
  effective?: string
  jurisdiction?: string
  path: string
  official?: string
  P_state?: string
  files?: string
  reason?: string
  ruleId?: number
  fragmentId: number | null
  unitId: number | null
  editionId: number | null
  excerpt: string | null
  contentHash: string | null
}
export interface Edge {
  id: string
  src: string
  target: string
  kind: string
  context: string
  note: string
}
export interface Zone {
  zone: string
  use: string[]
  BCR: string
  FAR: string
}
interface Period {
  asOf: string
  refs: string[]
}
export interface Catalog {
  catalog: string
  generationId: number
  knownAt: string
  sourceKnownAt: string
  version: string
  topics: Topic[]
  refs: Record<string, Reference>
  edges: Edge[]
  routes: {
    A: Zone
    B: Zone
    BCR: string[]
    FAR: string[]
    exceptions: string[]
    MIX: string[]
    계획영향: string[]
    이전: Period
    이후: Period
  }
}
// 한 문장으로 활성 세대·메타·대응표·본문을 같은 스냅샷에서 읽는다.
export const loadCatalog = async (
  db: DataSource,
): Promise<Catalog | undefined> => {
  const [data]: Catalog[] =
    await db.query(`SELECT c.catalog,g.id::int "generationId",c.version,c.spec->>'knownAt' "sourceKnownAt",to_char(g.known_at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') "knownAt",c.spec->'routes' routes,
 (SELECT jsonb_agg((t.trigger_spec||jsonb_build_object('code',t.code,'label',t.label)) ORDER BY t.code)
 FROM ledger.topic t WHERE t.catalog=c.catalog AND t.action='신축') topics,
 (SELECT jsonb_object_agg(r.ref,r.spec||jsonb_build_object('fragmentId',f.id,'editionId',f.edition_id,'unitId',f.unit_id,'contentHash',f.digest,'excerpt',CASE WHEN f.id IS NULL THEN NULL WHEN EXISTS (SELECT FROM ledger.edge e WHERE e.catalog=r.catalog AND e.src_id=f.id AND e.kind='이동') THEN right(f.body,350) ELSE left(f.body,350) END))
 FROM ledger.review_ref r LEFT JOIN ledger.fragment f ON f.id=r.fragment_id AND f.digest=r.spec->>'body_sha256'
 WHERE r.catalog=c.catalog) refs,
 (SELECT jsonb_agg(jsonb_build_object('id',code,'context',context,'src',src_key,'target',target_key,'kind',kind,'note',note) ORDER BY code)
 FROM ledger.edge WHERE catalog=c.catalog AND recorded @> statement_timestamp()) edges
 FROM ledger.review_catalog c JOIN search.generation g ON g.id=c.generation AND g.state='활성'
 WHERE c.catalog='N01-v1' AND c.version='LAW-S3-v1.0' AND g.catalog='S2-A-v2'
 AND NOT EXISTS(SELECT FROM ledger.topic t CROSS JOIN LATERAL jsonb_each(t.trigger_spec->'mapping') a
 CROSS JOIN LATERAL jsonb_array_elements_text(a.value) AS x(ref)
 JOIN ledger.review_ref r ON r.catalog=t.catalog AND r.ref=x.ref
 LEFT JOIN ledger.mapping m ON m.topic_id=t.id AND m.role=a.key AND m.context=r.ref AND m.unit_id=r.unit_id
 WHERE t.catalog=c.catalog AND r.unit_id IS NOT NULL AND m.topic_id IS NULL)`)
  if (
    !data ||
    data.topics?.length !== 14 ||
    data.edges?.length !== 49 ||
    Object.keys(data.refs).length !== 115 ||
    Object.values(data.refs).some((r) => !r.reason && !r.fragmentId)
  )
    return
  return data
}
