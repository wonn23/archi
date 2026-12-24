/**
 * 관할(jurisdictions.ts)마다 법제처에서 지금 시행 중인 건축조례를 찾아 일조 높이 제한 조의 모든 항을 읽고
 * sunlight/<관할>.ts로 쓴다. 본문은 항·호의 줄바꿈이 남는 XML로 받는다. 이미 파일이 있는 관할은 건너뛰고, 인자로 준 관할만 다시 받는다.
 * 실행(apps/api에서): pnpm exec nest build && node dist/regulation-limits/seed/building-ordinances/collect-sunlight-rules.js
 */
import {existsSync, mkdirSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {config} from 'dotenv'
import {LawConfigError, LawConnectionError} from '@/common/errors/law.error'
import {fetchJson} from '@/common/http/fetch-json'
import {parseOpenLawXml} from '@/common/utils/open-law-xml'
import type {OrdinanceVersionScope} from '@/legal/law-open-api/dto/ordinance-search-request.dto'
import {
  ORDINANCE_SEARCH_MAX_PAGE_SIZE,
  type OrdinanceSearchItem,
  toOrdinanceDetailUrl,
  toOrdinanceSearchPage,
  toOrdinanceSearchUrl,
} from '@/legal/law-open-api/utils/ordinance'
import {
  BUILDING_ORDINANCE_JURISDICTIONS,
  FORMER_ORDINANCE_ORGANIZATIONS,
} from './jurisdictions'
import {
  localName,
  type OrdinanceDetailBody,
  pickBuildingOrdinance,
  pickInForceVersion,
  toSunlightRule,
} from './parse-sunlight-article'
import {withSunlightClauses} from './parse-sunlight-clauses'
import type {SunlightRuleEntry} from './sunlight-rule'

/** 법제처 서버에 부담을 주지 않도록 호출 사이에 쉬는 시간 */
const PAUSE_MS = 300

const OUTPUT_DIR = resolve(
  process.cwd(),
  'src/regulation-limits/seed/building-ordinances/sunlight',
)

export const toFileName = (jurisdiction: string) =>
  `${jurisdiction.replaceAll(' ', '-')}.ts`

const pause = () => new Promise((done) => setTimeout(done, PAUSE_MS))

const searchAll = async (
  keyword: string,
  key: string,
  versionScope: OrdinanceVersionScope = '최신공포본',
) => {
  const items: OrdinanceSearchItem[] = []
  for (let page = 1; ; page++) {
    await pause()
    const {items: pageItems, totalCount} = toOrdinanceSearchPage(
      await fetchJson(
        toOrdinanceSearchUrl(
          {
            keyword,
            searchScope: 'LAW_NAME',
            versionScope,
            sort: 'lasc',
            currentPage: page,
            pageSize: ORDINANCE_SEARCH_MAX_PAGE_SIZE,
          },
          key,
        ),
        LawConnectionError,
      ),
    )
    items.push(...pageItems)
    if (
      pageItems.length === 0 ||
      page * ORDINANCE_SEARCH_MAX_PAGE_SIZE >= totalCount
    ) {
      return items
    }
  }
}

/** 관할의 건축조례 최신공포본 하나를 고른다. 이름이 바뀐 관할은 옛 이름으로 찾는다 */
const findOrdinance = async (jurisdiction: string, key: string) => {
  const former = FORMER_ORDINANCE_ORGANIZATIONS[jurisdiction]
  if (!former) {
    return pickBuildingOrdinance(
      jurisdiction,
      await searchAll(`${localName(jurisdiction)} 건축`, key),
    )
  }
  const {organization, name} = former
  const items = await searchAll(`${name} 건축`, key)
  const pick = pickBuildingOrdinance(
    name,
    items
      .filter((item) => item.지자체기관명 === organization)
      .map((item) => ({...item, 지자체기관명: name})),
  )
  return pick.ok
    ? {
        ...pick,
        note: `법제처에 옛 이름 '${pick.item.자치법규명}'(${organization})으로 남은 현행본이다`,
      }
    : pick
}

/** 최신공포본이 아직 시행 전이면 전체버전에서 지금 시행 중인 버전을 찾는다 */
const inForce = async (item: OrdinanceSearchItem, key: string) => {
  const today = new Date().toISOString().slice(0, 10).replaceAll('-', '')
  return item.시행일자 <= today
    ? item
    : pickInForceVersion(
        item,
        await searchAll(item.자치법규명, key, '전체버전'),
        today,
      )
}

const collect = async (
  jurisdiction: string,
  key: string,
): Promise<SunlightRuleEntry> => {
  const pick = await findOrdinance(jurisdiction, key)
  if (!pick.ok) {
    return {
      status: 'UNRESOLVED',
      unresolved: {
        jurisdiction,
        reason: pick.reason,
        ordinanceTitle: null,
        officialId: null,
        article: null,
      },
    }
  }
  const item = await inForce(pick.item, key)
  await pause()
  const body = parseOpenLawXml<OrdinanceDetailBody['LawService']>(
    await fetchJson(
      toOrdinanceDetailUrl(
        {ordinanceSerialNo: item.자치법규일련번호},
        key,
        'XML',
      ),
      LawConnectionError,
    ),
    'LawService',
    '해당 자치법규를 찾지 못했습니다',
  )
  return withSunlightClauses(
    toSunlightRule(jurisdiction, {LawService: body}, pick.note),
    [body.조문?.조 ?? []].flat(),
  )
}

export const toSource = (entry: SunlightRuleEntry) =>
  [
    "import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'",
    '',
    '/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */',
    `export default defineSunlightRule(${JSON.stringify(entry, null, 2)})`,
    '',
  ].join('\n')

const main = async () => {
  config({
    path: resolve(
      process.cwd(),
      `.env.${process.env.NODE_ENV || 'development'}`,
    ),
  })
  const key = process.env.OPEN_LAW_GO_KR_KEY
  LawConfigError.assert(key, undefined, {env: 'OPEN_LAW_GO_KR_KEY'})
  mkdirSync(OUTPUT_DIR, {recursive: true})
  // 인자로 준 관할(예: '경기도 과천시')은 파일이 있어도 다시 받는다
  const refresh = process.argv.slice(2)
  for (const jurisdiction of BUILDING_ORDINANCE_JURISDICTIONS) {
    const path = resolve(OUTPUT_DIR, toFileName(jurisdiction))
    if (existsSync(path) && !refresh.includes(jurisdiction)) continue
    // 조회 오류는 사유로 남기고 다음 관할로 넘어간다. 오류 메시지에는 인증키가 들어가지 않는다
    const entry = await collect(jurisdiction, key).catch(
      (error: Error): SunlightRuleEntry => ({
        status: 'UNRESOLVED',
        unresolved: {
          jurisdiction,
          reason: `법제처 조회 실패: ${error.name} ${error.message}`,
          ordinanceTitle: null,
          officialId: null,
          article: null,
        },
      }),
    )
    writeFileSync(path, toSource(entry))
    console.log(
      entry.status === 'RESOLVED'
        ? `RESOLVED ${jurisdiction} ${entry.rule.ordinanceTitle} ${entry.rule.article}`
        : `UNRESOLVED ${jurisdiction} ${entry.unresolved.reason}`,
    )
  }
}

// 다른 파일이 toSource를 가져다 쓸 때는 수집을 시작하지 않는다
if (require.main === module) void main()
