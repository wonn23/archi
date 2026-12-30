import type {CurrentLaw, LawProvision} from '@/law/law-query.service'
import {normalizeText} from './annex'
import type {OrdinanceAnnex} from './review-building-use'

/** '김천시 도시계획 조례', '함안군 계획 조례', '창녕군계획 조례' */
const PLAN_ORDINANCE = /(?:도시|시|군)\s*계획\s*조례/

export const isPlanOrdinance = (name: string): boolean =>
  PLAN_ORDINANCE.test(name)

/** '별표', '별표 1~26', '별표 (별지)'처럼 별표를 한 파일로 묶어 올린 자리 */
const isBundle = ({path}: LawProvision, annexCount: number): boolean =>
  annexCount === 1 || /^별표$|~/.test(path)

/** 도시·군계획 조례에서 그 용도지역의 건축물을 정한 별표. 판정에는 쓰지 않고 확인할 곳으로 보여 준다. */
export const findOrdinanceAnnexes = (
  current: CurrentLaw,
  provisions: readonly LawProvision[],
  zones: readonly string[],
  jurisdiction: string,
): OrdinanceAnnex[] => {
  const {version, sourceUrl} = current
  const annexes = provisions.filter(({path}) => path.startsWith('별표'))
  const bundles = annexes.filter((annex) => isBundle(annex, annexes.length))
  return zones.flatMap((zone) => {
    const pattern = new RegExp(`${zone}.*건축할수[있없]는건축물`)
    // '[별표_19]계획관리지역_안에서_건축할_수_없는_건축물'처럼 띄어쓰기 대신 밑줄을 쓴 제목도 있다(김포시)
    const own = annexes.filter(({title}) =>
      pattern.test(normalizeText(title.replaceAll('_', ' '))),
    )
    // 제목으로 찾지 못하면 묶음 파일 안에 있을 수 있어 그 파일을 가리킨다
    return (own.length > 0 ? own : bundles).map(({path, title, body}) => ({
      zone,
      jurisdiction,
      title: version.name,
      article: path,
      annexTitle:
        own.length > 0
          ? title
          : `별표를 한 파일로 묶은 조례입니다. ${zone}의 별표를 찾아 확인하세요.`,
      effectiveFrom: version.effectiveDate,
      sourceUrl,
      text: body,
    }))
  })
}
