/** 토지이용규제 행위제한정보(arLandUseInfo) 요청과 응답 해석. */
import type {
  EumList,
  EumRegulation,
  EumRegulationAct,
  EumRegulationsQuery,
} from '@archi/types'
import {compact, isEmpty} from 'lodash'
import {count, eumXmlBody, isJson, rows, text} from './eum'

export const regulationsParams = (query: EumRegulationsQuery) => {
  const {areaCd, ucodeList, landUseNm, lunCds} = query
  const params = {areaCd, ucodeList: ucodeList.join(',')}
  // 토지이용행위명과 토지이용코드는 택일이다. 코드가 있으면 코드를 쓴다.
  return isEmpty(lunCds)
    ? {...params, landUseNm}
    : {...params, lunCds: lunCds?.join(',')}
}

const conditionLabel = (conditions: Map<string, string>, no: string) =>
  conditions.get(no) ?? `(조건 번호 ${no})`

const parseAct = (
  act: Record<string, unknown>,
  conditions: Map<string, string>,
): EumRegulationAct => {
  const conditionNos = isJson(act.QNODE_CONDS) ? act.QNODE_CONDS.item : []
  return {
    actName: text(act.ACT_NM),
    regulation: text(act.REG_NM),
    conditions: (Array.isArray(conditionNos) ? conditionNos : [])
      .map(text)
      .filter(Boolean)
      .map((no) => conditionLabel(conditions, no)),
    landUses: rows(act.luInfoList).map((landUse) => ({
      name: text(landUse.NODE_DESC),
      refLaws: compact(
        [
          landUse.LU_REF_LAW_NM1,
          landUse.LU_REF_LAW_NM2,
          landUse.LU_REF_LAW_NM3,
        ].map(text),
      ),
      definition: text(landUse.DEF_REF),
    })),
  }
}

/**
 * 조건·제한 예외사항은 응답 뒤쪽 QnodeCond에 번호(RNUM)와 함께 모여 오므로,
 * 행위마다 달린 번호(QNODE_CONDS.item)를 문장으로 풀어 붙인다.
 */
export const parseRegulations = (doc: unknown): EumList<EumRegulation> => {
  const body = eumXmlBody(doc)
  const conditions = new Map(
    rows(body.QnodeCond).map((cond) => [
      text(cond.RNUM),
      text(cond.QNODE_DESC),
    ]),
  )
  return {
    totalCount: count(body.totalSize),
    items: rows(body.ActReg).map((region) => ({
      ucode: text(region.UCODE),
      uname: text(region.UNAME),
      refLawCode: text(region.UCODE_REF_LAW_CD),
      refLawName: text(region.UCODE_REF_LAW_NM),
      acts: rows(region.actRegList).map((act) => parseAct(act, conditions)),
    })),
  }
}
