import {omit} from 'lodash'
import {toFlatRule, type FlatRule} from '@/legal/rules/utils/flat-rule'
import type {BuildingOrdinanceClause} from '@/regulation-limits/entities/building-ordinance-clause.entity'

/** 건축조례 조문과 규칙의 공통 정보를 합친 것. 출처 이름과 조문은 조례의 말로 부른다 */
export type FlatClause = Omit<
  FlatRule<BuildingOrdinanceClause>,
  | 'authorityLevel'
  | 'itemKey'
  | 'provisionId'
  | 'sourceTitle'
  | 'sourceArticle'
  | 'serialNo'
  | 'promulgationNo'
> & {
  ordinanceTitle: string
  article: string
  serialNo: string
  promulgationNo: string
}

export const toFlatClause = (clause: BuildingOrdinanceClause): FlatClause => {
  const flat = toFlatRule(clause)
  const {sourceTitle, sourceArticle, serialNo, promulgationNo} = flat
  return {
    ...omit(flat, [
      'authorityLevel',
      'itemKey',
      'provisionId',
      'sourceTitle',
      'sourceArticle',
    ]),
    ordinanceTitle: sourceTitle,
    article: sourceArticle,
    // 조례는 늘 일련번호와 공포번호가 있다
    serialNo: serialNo!,
    promulgationNo: promulgationNo!,
  }
}
