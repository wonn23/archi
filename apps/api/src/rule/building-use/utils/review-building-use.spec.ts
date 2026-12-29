import {describe, expect, it} from 'vitest'
import {ITEM_RULES} from '@/rule/building-use/constants/annex-rules'
import {USE_NAMES} from '@/rule/building-use/constants/use-names'
import {partsOf} from '@/rule/building-use/constants/use-parts'
import {ZONING_DISTRICTS} from '@/rule/regulation-limits/utils/zoning-districts'
import {normalizeText, splitAnnex, splitUseClasses} from './annex'
import {PLANNING_DECREE_PROVISIONS, USE_CLASSES_TEXT} from './decree.fixtures'
import {findOverlays} from './overlays'
import {readAnnex} from './read-annex'
import {reviewBuildingUse, type BuildingUseInput} from './review-building-use'
import {readZoneAnnexes} from './zone-annexes'

const REFS = readZoneAnnexes(
  Object.entries(PLANNING_DECREE_PROVISIONS)
    .filter(([path]) => path.startsWith('제71조'))
    .map(([path, text]) => ({path, text})),
)
const ANNEXES = REFS.map((ref) => ({
  ...ref,
  text: PLANNING_DECREE_PROVISIONS[ref.annexPath]!,
}))
const CLASSES = splitUseClasses(USE_CLASSES_TEXT)

const input = (overrides: Partial<BuildingUseInput>): BuildingUseInput => ({
  buildingUse: '단독주택',
  zones: [{name: '제2종일반주거지역', areaSqm: null}],
  unknownZones: [],
  overlays: [],
  overlayNotices: [],
  referenceDate: '2026-12-26',
  areaSqm: 400,
  siteAreaSqm: 500,
  floors: 3,
  hasPlan: false,
  planning: {
    title: '국토의 계획 및 이용에 관한 법률 시행령',
    effectiveFrom: '2026-12-03',
    sourceUrl: 'https://example.com/planning',
    annexes: ANNEXES,
  },
  building: {
    title: '건축법 시행령',
    effectiveFrom: '2026-11-12',
    sourceUrl: 'https://example.com/building',
    text: USE_CLASSES_TEXT,
  },
  ordinances: [],
  ...overrides,
})

const review = (
  zone: string,
  buildingUse: string,
  overrides: Partial<BuildingUseInput> = {},
) =>
  reviewBuildingUse(
    input({zones: [{name: zone, areaSqm: null}], buildingUse, ...overrides}),
  )

/** 별표 하나의 글을 고친 시행령 */
const amended = (
  annexPath: string,
  edit: (text: string) => string,
): Pick<BuildingUseInput, 'planning'> => {
  const {planning} = input({})
  const annexes = ANNEXES.map((annex) => {
    if (annex.annexPath !== annexPath) return annex
    const text = edit(annex.text)
    expect(text).not.toBe(annex.text)
    return {...annex, text}
  })
  return {planning: {...planning!, annexes}}
}

describe('별표 읽기', () => {
  it('제71조에서 용도지역 21곳의 별표와 방향을 읽는다', () => {
    expect(REFS.map(({zone}) => zone)).toEqual([...ZONING_DISTRICTS])
    expect(
      REFS.filter(({isAllowList}) => !isAllowList).map(({zone}) => zone),
    ).toEqual([
      '준주거지역',
      '중심상업지역',
      '일반상업지역',
      '근린상업지역',
      '유통상업지역',
      '준공업지역',
      '계획관리지역',
    ])
  })

  it.each(ANNEXES)('$annexPath($zone)의 모든 목을 해석한다', (annex) => {
    const {text, isAllowList} = annex
    const {unread, items} = readAnnex(text, isAllowList, CLASSES)
    expect(unread).toEqual([])
    const count = splitAnnex(text).flatMap((section) => section.items).length
    expect(items).toHaveLength(count)
  })

  it('해석 데이터의 글은 모두 별표에 있고, 용도 코드는 모두 용도 단위를 가리킨다', () => {
    const texts = new Set(
      ANNEXES.flatMap(({text}) => splitAnnex(text)).flatMap(({items}) =>
        items.map((item) => normalizeText(item.text)),
      ),
    )
    expect(ITEM_RULES.filter(({text}) => !texts.has(text))).toEqual([])
    const codes = [
      ...ITEM_RULES.flatMap(({parts}) =>
        parts.flatMap(({uses, except = []}) => [...uses, ...except]),
      ),
      ...Object.values(USE_NAMES).flatMap((options) =>
        options.flatMap((option) => option.codes),
      ),
    ].filter((code) => code !== '*')
    expect(codes.filter((code) => partsOf(code).length === 0)).toEqual([])
  })
})

describe('건물 용도 판정', () => {
  it.each([
    // 건축할 수 있는 건축물을 적은 별표
    ['제1종전용주거지역', '단독주택', '적합'],
    ['제1종전용주거지역', '다가구주택', '확인필요'],
    ['제1종전용주거지역', '아파트', '부적합'],
    ['제2종전용주거지역', '아파트', '적합'],
    ['제1종일반주거지역', '아파트', '부적합'],
    ['제1종일반주거지역', '다세대주택', '적합'],
    ['제2종일반주거지역', '일반음식점', '확인필요'],
    ['제2종일반주거지역', '안마시술소', '부적합'],
    ['제3종일반주거지역', '위락시설', '부적합'],
    ['전용공업지역', '공장', '적합'],
    ['전용공업지역', '단독주택', '부적합'],
    ['일반공업지역', '의료시설', '확인필요'],
    ['보전녹지지역', '공장', '부적합'],
    ['자연녹지지역', '일반음식점', '확인필요'],
    ['자연녹지지역', '노유자시설', '적합'],
    // 건축할 수 없는 건축물을 적은 별표
    ['준주거지역', '아파트', '적합'],
    ['준주거지역', '위락시설', '부적합'],
    ['준주거지역', '안마시술소', '확인필요'],
    ['일반상업지역', '업무시설', '적합'],
    ['일반상업지역', '위락시설', '직접판단'],
    ['일반상업지역', '단독주택', '확인필요'],
    ['유통상업지역', '아파트', '부적합'],
    ['준공업지역', '일반음식점', '적합'],
    ['준공업지역', '묘지 관련 시설', '부적합'],
    ['계획관리지역', '아파트', '부적합'],
    ['계획관리지역', '업무시설', '부적합'],
    ['계획관리지역', '단독주택', '적합'],
  ])('%s의 %s은(는) %s', (zone, use, expected) => {
    expect(review(zone, use).applicability).toBe(expected)
  })

  it('면적에 따라 별표 1의 분류가 바뀌면 판정도 바뀐다', () => {
    const verdict = (areaSqm: number) =>
      review('준주거지역', '단란주점', {areaSqm}).applicability
    expect([verdict(100), verdict(200)]).toEqual(['부적합', '부적합'])
    const office = (areaSqm: number) =>
      review('제1종일반주거지역', '사무소', {areaSqm}).applicability
    expect([office(29), office(400), office(500)]).toEqual([
      '적합',
      '확인필요',
      '부적합',
    ])
  })

  it('시행령이 정한 면적을 문턱에서 가른다', () => {
    const verdict = (areaSqm: number) =>
      review('준공업지역', '공장', {areaSqm}).applicability
    expect([verdict(4999.9999), verdict(5000)]).toEqual(['적합', '확인필요'])
    const farmhouse = (siteAreaSqm: number) =>
      review('농림지역', '단독주택', {siteAreaSqm}).applicability
    expect([farmhouse(999.9), farmhouse(1000)]).toEqual(['적합', '부적합'])
  })

  it('4층 이하만 되는 지역에서 5층이면 부적합이고, 단지형일 수 있는 주택은 단정하지 않는다', () => {
    const verdict = (zone: string, use: string, floors: number) =>
      review(zone, use, {floors}).applicability
    expect(verdict('제1종일반주거지역', '의원', 4)).toBe('적합')
    expect(verdict('제1종일반주거지역', '의원', 5)).toBe('부적합')
    expect(verdict('제1종일반주거지역', '다세대주택', 5)).toBe('직접판단')
    expect(verdict('제1종일반주거지역', '다세대주택', 7)).toBe('부적합')
    expect(verdict('계획관리지역', '단독주택', 5)).toBe('부적합')
  })

  it('비어 있는 값이 결과를 가르면 그 값만 요청하고, 가르지 않으면 바로 판정한다', () => {
    const blank = {areaSqm: null, siteAreaSqm: null, floors: null}
    const floors = review('제1종일반주거지역', '의원', blank)
    expect(floors.applicability).toBe('확인필요')
    expect(floors.headline).toBe('지상 층수 입력 필요')
    expect(review('준공업지역', '공장', blank).headline).toBe(
      '연면적 입력 필요',
    )
    // 150㎡ 이상이면 위락시설이라 주거지역과의 거리에 따라 부적합할 수 있다.
    expect(review('일반상업지역', '단란주점', blank).reasons[0]).toContain(
      '적합 또는 부적합',
    )
    expect(review('제2종일반주거지역', '의원', blank).applicability).toBe(
      '적합',
    )
    expect(review('준주거지역', '위락시설', blank).applicability).toBe('부적합')
  })

  it('분류 안에서 결과가 갈리면 세부 용도별로 나누어 보여 준다', () => {
    const {applicability, judgments} = review(
      '제2종일반주거지역',
      '교육연구시설',
    )
    expect(applicability).toBe('직접판단')
    expect(judgments[0]!.cases).toMatchObject([
      {label: '유치원, 초등학교, 중학교·고등학교', applicability: '적합'},
      {applicability: '확인필요'},
    ])
  })

  it('조례에 맡긴 용도는 단정하지 않고 관할 조례 별표를 근거로 보여 준다', () => {
    const ordinance = {
      zone: '제2종일반주거지역',
      jurisdiction: '경상북도 김천시',
      title: '김천시 도시계획 조례',
      article: '별표 4',
      annexTitle: '제2종일반주거지역 안에서 건축할 수 있는 건축물',
      effectiveFrom: '2026-01-01',
      sourceUrl: 'https://example.com/ordinance',
      text: '',
    }
    const sources = (use: string) =>
      review('제2종일반주거지역', use, {
        ordinances: [ordinance],
      }).legalBasis.map(({sourceTitle}) => sourceTitle)
    expect(sources('일반음식점')).toContain('김천시 도시계획 조례')
    expect(sources('의원')).not.toContain('김천시 도시계획 조례')
  })

  it.each(ZONING_DISTRICTS)(
    '%s에서 고를 수 있는 모든 용도를 판정한다',
    (zone) => {
      const blank = {areaSqm: null, siteAreaSqm: null, floors: null}
      for (const use of Object.keys(USE_NAMES)) {
        const {headline, reasons} = review(zone, use, blank)
        expect(headline, use).toBeTruthy()
        expect(reasons.join(), use).not.toContain('바뀌어')
      }
    },
  )
})

describe('여러 제한이 겹친 대지', () => {
  it('용도지역마다 결과가 다르면 고르지 않고, 같으면 그 결과로 정한다', () => {
    const zones = (...names: string[]) =>
      names.map((name) => ({name, areaSqm: '500'}))
    const differing = reviewBuildingUse(
      input({
        buildingUse: '아파트',
        zones: zones('제1종일반주거지역', '준주거지역'),
      }),
    )
    expect(differing.applicability).toBe('직접판단')
    expect(differing.judgments[0]!.cases).toMatchObject([
      {applicability: '부적합'},
      {applicability: '적합'},
    ])
    const same = reviewBuildingUse(
      input({
        buildingUse: '아파트',
        zones: zones('제2종일반주거지역', '준주거지역'),
      }),
    )
    expect(same.applicability).toBe('적합')
  })

  it('지구단위계획구역이면 용도지역 기준 결과만 알리고 확정하지 않는다', () => {
    const plan = (name: string, cnflcAt: string, code = 'UQQ300') =>
      ({
        prposAreaDstrcCodeNm: name,
        prposAreaDstrcCode: code,
        cnflcAt,
      }) as Parameters<typeof findOverlays>[0][number]
    const zone = '준주거지역'
    const verdict = (plans: ReturnType<typeof plan>[]) =>
      review(zone, '아파트', {overlays: findOverlays(plans, [zone]).blocking})
    const blocked = verdict([plan('지구단위계획구역', '1')])
    expect(blocked.applicability).toBe('확인필요')
    expect(blocked.headline).toContain('용도지역 기준 적합')
    // 맞닿기만 한 계획과, 농림지역에만 해당하는 구역은 결과를 막지 않는다.
    expect(
      verdict([plan('지구단위계획구역', '3'), plan('농업진흥구역', '1')])
        .applicability,
    ).toBe('적합')
  })
})

describe('법령이 개정된 경우', () => {
  it('조건이 바뀐 목은 옛 해석을 쓰지 않고, 그 호의 용도만 재확인으로 둔다', () => {
    const planning = amended('별표 14', (text) => text.replace('5천', '3천'))
    const factory = review('준공업지역', '공장', planning)
    expect(factory.applicability).toBe('확인필요')
    expect(factory.headline).toContain('재확인 필요')
    expect(review('준공업지역', '위락시설', planning).applicability).toBe(
      '부적합',
    )
    expect(review('준공업지역', '의료시설', planning).applicability).toBe(
      '적합',
    )
  })

  it('호 전체를 더하거나 뺀 개정은 새 글로 바로 판정한다', () => {
    const added = amended('별표 14', (text) =>
      text.replace(
        /(\n\s*)(2\. 지역 여건)/,
        '$1다. 「건축법 시행령」 별표 1 제9호의 의료시설$1$2',
      ),
    )
    expect(review('준공업지역', '의료시설', added).applicability).toBe('부적합')
    const removed = amended('별표 14', (text) =>
      text.replace('「건축법 시행령」 별표 1 제16호의 위락시설', '삭제'),
    )
    expect(review('준공업지역', '위락시설', removed).applicability).toBe('적합')
  })

  it('띄어쓰기, 가운뎃점, 개정 표시만 바뀌면 그대로 판정한다', () => {
    const planning = amended('별표 5', (text) =>
      text
        .replaceAll('ㆍ', '·')
        .replace('<개정 2023. 5. 15.>', '<개정 2027. 1. 1.>')
        .replaceAll('  ', ' '),
    )
    expect(review('제2종일반주거지역', '의원', planning).applicability).toBe(
      '적합',
    )
  })

  it('호의 머리글이나 별표의 틀이 바뀌면 그 별표로는 판정하지 않는다', () => {
    const header = amended('별표 4', (text) =>
      text.replace('[4층 이하', '[3층 이하'),
    )
    expect(review('제1종일반주거지역', '의원', header).applicability).toBe(
      '확인필요',
    )
    const shape = amended('별표 7', () => '전부개정된 글')
    expect(review('준주거지역', '아파트', shape).applicability).toBe('확인필요')
  })

  it('별표 1에서 그 용도의 호가 바뀌면 분류를 다시 확인하게 한다', () => {
    const {building} = input({})
    const text = USE_CLASSES_TEXT.replace(
      '단란주점으로서 같은 건축물에 해당 용도로 쓰는 바닥면적의 합계가 150',
      '단란주점으로서 같은 건축물에 해당 용도로 쓰는 바닥면적의 합계가 300',
    )
    expect(text).not.toBe(USE_CLASSES_TEXT)
    const changed = {building: {...building!, text}}
    expect(review('준주거지역', '일반음식점', changed).headline).toContain(
      '재확인 필요',
    )
    expect(review('준주거지역', '아파트', changed).applicability).toBe('적합')
  })

  it('시행 중인 버전의 본문이 없으면 옛 본문으로 판정하지 않는다', () => {
    expect(review('준주거지역', '아파트', {planning: null}).applicability).toBe(
      '확인필요',
    )
  })
})
