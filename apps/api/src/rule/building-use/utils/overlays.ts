/** 용도지역의 별표 대신, 또는 별표에 더해 용도를 제한하는 지역·지구·구역을 찾는다. */
import type {LandUsePlan} from '@archi/types'
import {uniq} from 'lodash'

interface OverlayRule {
  pattern: RegExp
  /** 이 용도지역일 때만 해당한다. 없으면 모든 용도지역 */
  zone?: string
  reason: string
}

const OVERLAYS: OverlayRule[] = [
  {
    pattern: /지구단위계획구역/,
    reason:
      '지구단위계획에 맞게 건축해야 하고, 지구단위계획이 용도 제한을 완화하거나 강화했을 수 있습니다(법 제52조·제54조).',
  },
  {
    pattern: /취락지구/,
    reason:
      '별표 2~22가 아니라 취락지구의 건축제한을 적용합니다(법 제76조제5항제1호, 영 제78조).',
  },
  {
    pattern: /개발진흥지구/,
    reason:
      '지구단위계획이나 개발계획에 따른 건축제한을 적용합니다(법 제76조제5항제1호의2, 영 제79조).',
  },
  {
    pattern: /복합용도지구/,
    reason:
      '복합용도지구의 건축제한을 적용합니다(법 제76조제5항제1호의3, 영 제81조).',
  },
  {
    pattern: /농공단지/,
    reason:
      '산업입지 및 개발에 관한 법률에서 정하는 바에 따릅니다(법 제76조제5항제2호).',
  },
  {
    pattern: /(?<!준)산업단지/,
    reason:
      '산업단지 개발계획과 관리기본계획이 정한 입주 업종과 용도를 확인해야 합니다.',
  },
  {
    pattern: /농업진흥|농업보호구역/,
    zone: '농림지역',
    reason: '농지법에서 정하는 바에 따릅니다(법 제76조제5항제3호).',
  },
  {
    pattern: /보전산지|공익용산지|임업용산지/,
    zone: '농림지역',
    reason: '산지관리법에서 정하는 바에 따릅니다(법 제76조제5항제3호).',
  },
  {
    pattern: /초지/,
    zone: '농림지역',
    reason: '초지법에서 정하는 바에 따릅니다(법 제76조제5항제3호).',
  },
  {
    pattern:
      /공원구역|자연공원|상수원보호구역|문화유산|천연기념물|자연유산|해양보호구역/,
    zone: '자연환경보전지역',
    reason:
      '그 구역을 정한 법률에서 정하는 바에 따릅니다(법 제76조제5항제4호).',
  },
  {
    pattern: /수산자원보호구역/,
    reason:
      '수산자원관리법에서 정하는 바에 따릅니다(법 제76조제5항제5호, 영 제83조제3항).',
  },
  {
    pattern: /개발제한구역|도시자연공원구역|시가화조정구역/,
    reason: '그 구역의 건축제한을 따로 정합니다(영 제83조제3항).',
  },
  {
    pattern: /도시혁신구역|복합용도구역|입체복합구역/,
    reason: '공간재구조화계획 등 구역의 계획이 용도를 따로 정합니다.',
  },
  {
    pattern: /경관지구|방재지구|보호지구|특정용도제한지구/,
    reason:
      '용도지구의 건축제한을 조례로 따로 정합니다(법 제76조제2항, 영 제72조·제75조·제76조·제80조).',
  },
]

/** 도시·군계획시설의 지역지구코드. regulation-limits의 site-context와 같은 범위다. */
const URBAN_FACILITY_CODE = /^UQ[S-Y]/

export interface Overlay {
  names: string[]
  reason: string
}

/** 결과를 확정하지 못하게 하는 것과 안내만 할 것. 맞닿기만 한 계획(접합 3)은 뺀다. */
export const findOverlays = (
  plans: readonly LandUsePlan[],
  zones: readonly string[],
): {blocking: Overlay[]; notices: string[]} => {
  const onSite = plans.filter(({cnflcAt}) => cnflcAt !== '3')
  const namesOf = (items: readonly LandUsePlan[]) =>
    uniq(items.map(({prposAreaDstrcCodeNm}) => prposAreaDstrcCodeNm))
  const facilities = onSite.filter(({prposAreaDstrcCode}) =>
    URBAN_FACILITY_CODE.test(prposAreaDstrcCode),
  )
  const inside = namesOf(facilities.filter(({cnflcAt}) => cnflcAt === '1'))
  const partly = namesOf(facilities.filter(({cnflcAt}) => cnflcAt !== '1'))
  const blocking = OVERLAYS.filter(
    ({zone}) => zone === undefined || zones.includes(zone),
  )
    .map(({pattern, reason}) => ({
      names: namesOf(onSite).filter((name) => pattern.test(name)),
      reason,
    }))
    .filter(({names}) => names.length > 0)
  return {
    blocking:
      inside.length > 0
        ? [
            ...blocking,
            {
              names: inside,
              reason:
                '도시·군계획시설 부지입니다. 그 시설이 아닌 건축물은 허가할 수 없고(법 제64조), 시설 자체에는 용도지역의 건축제한을 적용하지 않습니다(영 제83조제1항).',
            },
          ]
        : blocking,
    notices:
      partly.length > 0
        ? [
            `대지 일부가 도시·군계획시설(${partly.join(', ')})에 걸립니다. 그 부분에는 시설이 아닌 건축물을 지을 수 없습니다(법 제64조).`,
          ]
        : [],
  }
}
