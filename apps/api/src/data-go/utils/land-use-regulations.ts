/** 토지이용규제정보서비스 행위제한정보(arLandUseInfoService/DTarLandUseInfo) 요청 주소와 응답 해석. */
import type {LandUseAct, LandUseRegulation, LandUseRegulationsQuery} from '@archi/types'
import {compact, uniq} from 'lodash'
import {DATA_GO_BASE_URL, dataGoItems} from './data-go'

export const LAND_USE_REGULATIONS_URL = `${DATA_GO_BASE_URL}/arLandUseInfoService/DTarLandUseInfo`

/** 빈 태그는 빈 문자열로 온다. */
type Tag<T> = T | ''

interface RawLandUse {
  NODE_DESC?: string
  LU_REF_LAW_NM1?: string
  LU_REF_LAW_NM2?: string
  LU_REF_LAW_NM3?: string
  DEF_REF?: string
}

interface RawAct {
  /** 해당 행위의 규제 정보가 없으면 ACT_NM·REG_NM 없이 NODE_DESC '검색결과 없음'만 온다. */
  ACT_NM?: string
  REG_NM?: string
  QNODE_CONDS?: Tag<{RNUM?: string[]}>[]
  luInfoList?: Tag<RawLandUse>[]
}

interface LandUseRegulationsItems {
  item?: {
    UCODE?: string
    UNAME?: string
    UCODE_REF_LAW_CD?: string
    UCODE_REF_LAW_NM?: string
    actRegList?: Tag<RawAct>[]
  }[]
  /** 조건·제한·예외사항. item 안이 아니라 item과 나란히 오고, RNUM으로 행위의 QNODE_CONDS와 이어진다. */
  QnodeCond?: {QNODE_DESC?: string; RNUM?: string}[]
}

/** 요청 URL. 인증키가 들어가므로 로그·오류 메시지에 남기지 않는다. */
export const landUseRegulationsUrl = (
  query: LandUseRegulationsQuery,
  key: string,
): string => {
  const params = new URLSearchParams({
    serviceKey: key,
    areaCd: query.areaCd,
    // 여러 지역지구는 쉼표로 이어 한 번에 조회한다.
    ucodeList: query.ucodeList.join(','),
    landUseNm: query.landUseNm,
  })
  return `${LAND_USE_REGULATIONS_URL}?${params}`
}

export const parseLandUseRegulations = (doc: unknown): LandUseRegulation[] => {
  const items = dataGoItems<LandUseRegulationsItems>(doc)
  const conditions = new Map(
    (items?.QnodeCond ?? []).map((cond) => [cond.RNUM, cond.QNODE_DESC ?? '']),
  )

  const toAct = (act: RawAct): LandUseAct => ({
    actNm: act.ACT_NM ?? '',
    regNm: act.REG_NM ?? '',
    conditions: uniq(
      compact(
        compact(act.QNODE_CONDS)
          .flatMap((conds) => conds.RNUM ?? [])
          .map((rnum) => conditions.get(rnum)),
      ),
    ),
    landUses: compact(act.luInfoList).map((landUse) => ({
      nodeDesc: landUse.NODE_DESC ?? '',
      refLaws: compact([landUse.LU_REF_LAW_NM1, landUse.LU_REF_LAW_NM2, landUse.LU_REF_LAW_NM3]),
      defRef: landUse.DEF_REF || undefined,
    })),
  })

  return (items?.item ?? []).map((item) => ({
    ucode: item.UCODE ?? '',
    uname: item.UNAME ?? '',
    ucodeRefLawCd: item.UCODE_REF_LAW_CD ?? '',
    ucodeRefLawNm: item.UCODE_REF_LAW_NM || undefined,
    acts: compact(item.actRegList)
      .filter((act) => act.ACT_NM)
      .map(toAct),
  }))
}
