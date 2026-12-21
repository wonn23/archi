/**
 * 도시계획 조례 시드(ordinances/)의 관할마다 법제처에서 현행 건축조례를 찾아 일조 높이 제한 조를 읽고
 * sunlight/<관할>.ts로 쓴다. 이미 파일이 있는 관할은 건너뛰고, 인자로 준 관할만 다시 받는다.
 * 실행(apps/api에서): pnpm exec nest build && node dist/regulation-limits/seed/building-ordinances/collect-sunlight-rules.js
 */
import {existsSync, mkdirSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {config} from 'dotenv'
import {uniq} from 'lodash'
import {LawConfigError, LawConnectionError} from '@/common/errors/law.error'
import {fetchJson} from '@/common/http/fetch-json'
import {
  ORDINANCE_SEARCH_MAX_PAGE_SIZE,
  type OrdinanceSearchItem,
  toOrdinanceDetail,
  toOrdinanceDetailUrl,
  toOrdinanceSearchPage,
  toOrdinanceSearchUrl,
} from '@/ordinance/utils/ordinance'
import {ORDINANCES} from '@/regulation-limits/seed/ordinances'
import {
  localName,
  type OrdinanceDetailBody,
  pickBuildingOrdinance,
  toSunlightRule,
} from './parse-sunlight-article'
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

const searchAll = async (keyword: string, key: string) => {
  const items: OrdinanceSearchItem[] = []
  for (let page = 1; ; page++) {
    await pause()
    const {items: pageItems, totalCount} = toOrdinanceSearchPage(
      await fetchJson(
        toOrdinanceSearchUrl(
          {
            keyword,
            searchScope: 'LAW_NAME',
            status: 'CURRENT',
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

const collect = async (
  jurisdiction: string,
  key: string,
): Promise<SunlightRuleEntry> => {
  const pick = pickBuildingOrdinance(
    jurisdiction,
    await searchAll(`${localName(jurisdiction)} 건축`, key),
  )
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
  await pause()
  const body = toOrdinanceDetail(
    await fetchJson(
      toOrdinanceDetailUrl(
        {ordinanceSerialNo: pick.item.자치법규일련번호},
        key,
      ),
      LawConnectionError,
    ),
  ) as unknown as OrdinanceDetailBody
  return toSunlightRule(jurisdiction, body, pick.note)
}

const toSource = (entry: SunlightRuleEntry) =>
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
  const jurisdictions = uniq(ORDINANCES.map(({jurisdiction}) => jurisdiction))
  // 인자로 준 관할(예: '경기도 과천시')은 파일이 있어도 다시 받는다
  const refresh = process.argv.slice(2)
  for (const jurisdiction of jurisdictions) {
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

void main()
