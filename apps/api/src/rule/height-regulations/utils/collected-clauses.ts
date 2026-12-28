/**
 * 규칙으로 옮겨 둔 조례 조문에서 대지의 지자체·용도지역·지구에 맞는 것을 고른다.
 * 조문 대상과 대지 정보를 이름으로 맞춰 볼 뿐, 적용 여부와 적합 판정은 하지 않는다.
 */
import type {HeightRegulationClause} from '@archi/types'
import {groupBy, maxBy} from 'lodash'
import type {FlatClause} from '@/rule/regulation-limits/utils/flat-clause'
import type {ClauseScope} from './clause'
import {governs} from '@/rule/regulation-limits/utils/rules'

/** 고르는 데 쓰는 조문의 정보 */
export type HeightClause = Pick<
  FlatClause,
  | 'id'
  | 'jurisdiction'
  | 'ordinanceTitle'
  | 'article'
  | 'promulgationNo'
  | 'sourceUrl'
  | 'sourceText'
  | 'effectiveFrom'
  | 'effectiveTo'
  | 'verificationStatus'
  | 'kind'
  | 'metric'
  | 'scope'
  | 'effect'
  | 'note'
>

export interface ClauseSite {
  /** 법정동명 */
  address: string
  /** 대지에 걸친 세분 용도지역 */
  zones: readonly string[]
  /** 대지에 걸린(접합 제외) 지역·지구·구역 이름 */
  planNames: readonly string[]
  /** 법규 기준일 YYYY-MM-DD */
  referenceDate: string
}

/** 이미 화면에 보여 주는 건축 조례의 조. 같은 조를 두 번 보여 주지 않으려고 뺀다. */
export interface ShownArticle {
  title: string
  article: string
}

const withoutSpaces = (text: string) => text.replace(/\s+/g, '')

/** 건축 조례와 도시·군계획 조례는 관할이 다르다(인천 강화군은 건축 조례만 군의 것이고 도시계획 조례는 인천광역시 것이다). */
const ordinanceKind = ({ordinanceTitle}: HeightClause) =>
  /건축/.test(ordinanceTitle) ? '건축' : '계획'

/** 조례 종류마다 대지를 관할하는 가장 좁은 지자체의 조문만 남긴다. */
const governingClauses = (
  clauses: readonly HeightClause[],
  address: string,
): HeightClause[] => {
  const governing = clauses.filter(({jurisdiction}) =>
    governs(jurisdiction, address),
  )
  return Object.values(groupBy(governing, ordinanceKind)).flatMap((group) => {
    const narrowest = maxBy(group, 'jurisdiction.length')?.jurisdiction
    return group.filter(({jurisdiction}) => jurisdiction === narrowest)
  })
}

/** '제1종자연경관지구' → '자연경관지구', '특화(수변)경관지구' → '특화경관지구' */
const districtBase = (name: string) =>
  withoutSpaces(name)
    .replace(/\([^)]*\)/g, '')
    .replace(/^제\d종/, '')

/** 조문의 대상 지구와 대지의 지구 이름이 같거나 한쪽이 다른 쪽의 상위 이름인지('경관지구'와 '자연경관지구') */
const isSameDistrict = (target: string, planName: string): boolean => {
  const [a, b] = [districtBase(target), districtBase(planName)]
  return a.endsWith(b) || b.endsWith(a)
}

/** 토지이용계획에 나오지 않아 대지 정보로 지정 여부를 알 수 없는 구역 */
const STREET_BLOCK_AREA = '가로구역별최고높이지정구역'

const matchZones = (
  zones: readonly string[],
  site: ClauseSite,
): string[] | null => {
  // '일반주거지역' 조문은 제1·2·3종일반주거지역에 모두 걸린다
  const found = site.zones.filter((zone) =>
    zones.some((target) => zone.endsWith(target)),
  )
  return found.length > 0 ? [`대지의 용도지역: ${found.join(', ')}`] : null
}

const matchSiteTypes = (
  siteTypes: readonly string[],
  site: ClauseSite,
): string[] | null => {
  if (siteTypes.includes(STREET_BLOCK_AREA)) {
    return ['가로구역별 높이 지정 여부는 대지 정보로 알 수 없어 확인 필요']
  }
  // 맞벽건축·전통시장 정비사업 같은 건축 방식은 지구·구역이 아니어서 여기서 맞는 것이 없다
  const districts = site.planNames.filter((name) => /(지구|구역)$/.test(name))
  const reasons = siteTypes.flatMap((target) =>
    districts
      .filter((name) => isSameDistrict(target, name))
      .map((name) => `대지의 ${name}(조문 대상: ${target})`),
  )
  return reasons.length > 0 ? reasons : null
}

/** 조문의 대상이 대지와 맞으면 그 이유, 아니면 null. 대상이 따로 없으면 지자체 전체에 걸리는 조문이다. */
const matchScope = (
  scope: ClauseScope | null,
  site: ClauseSite,
): string[] | null => {
  const {zones, siteTypes, buildingUses} = scope ?? {}
  const zoneReasons = zones?.length ? matchZones(zones, site) : []
  const siteReasons = siteTypes?.length ? matchSiteTypes(siteTypes, site) : []
  if (!zoneReasons || !siteReasons) return null
  const reasons = [...zoneReasons, ...siteReasons]
  return [
    ...(reasons.length > 0 ? reasons : ['지자체 전체에 걸리는 조문']),
    ...(buildingUses?.length ? [`대상 용도: ${buildingUses.join(', ')}`] : []),
  ]
}

/** '제36조제1항' → '제36조'. 별표면 null */
const articleOnly = (article: string): string | null =>
  /^제\d+조(?:의\d+)?/.exec(article)?.[0] ?? null

export const selectCollectedClauses = (
  clauses: readonly HeightClause[],
  site: ClauseSite,
  shownArticles: readonly ShownArticle[],
): HeightRegulationClause[] => {
  const {address, referenceDate} = site
  const shown = new Set(
    shownArticles.map(
      ({title, article}) => `${withoutSpaces(title)} ${article}`,
    ),
  )
  const effective = clauses.filter(
    ({verificationStatus, effectiveFrom, effectiveTo}) =>
      verificationStatus !== '폐기' &&
      effectiveFrom <= referenceDate &&
      (effectiveTo === null || referenceDate <= effectiveTo),
  )
  return governingClauses(effective, address).flatMap((clause) => {
    const {id, ordinanceTitle, article, sourceText, scope} = clause
    const {promulgationNo, effectiveFrom, metric, kind, effect} = clause
    const {sourceUrl, verificationStatus, note} = clause
    if (shown.has(`${withoutSpaces(ordinanceTitle)} ${articleOnly(article)}`)) {
      return []
    }
    const matchedBy = matchScope(scope, site)
    if (!matchedBy) return []
    return {
      id,
      title: ordinanceTitle,
      promulgationNo,
      effectiveFrom,
      article,
      metric,
      kind,
      maxFloors: effect && 'maxFloors' in effect ? effect.maxFloors : null,
      maxHeightM: effect && 'maxHeightM' in effect ? effect.maxHeightM : null,
      text: sourceText,
      sourceUrl,
      verificationStatus,
      matchedBy,
      note,
    }
  })
}
