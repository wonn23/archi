/** 설계안의 건폐율·용적률을 법정 한도와 비교한다. */
import type {RegulationLimitMetric, RegulationLimits} from '@archi/types'

export type DesignRatioVerdict = '적합' | '부적합' | '확인필요'

export interface DesignRatio {
  metric: RegulationLimitMetric
  verdict: DesignRatioVerdict
  /** 설계 면적 ÷ 대지면적 × 100. 대지면적을 모르면 null */
  percent: number | null
  areaSqm: number
  siteAreaSqm: number | null
}

/**
 * 설계 면적이 상한 면적 이하인지 본다. 비율은 반올림 때문에 한도와 같아 보일 수 있어 면적으로 비교한다.
 * 대지 전체에 적용할 한도가 확정되지 않았으면(용도지역 혼재, 조례 미수집 등) 확인필요로 둔다.
 */
export const toDesignRatio = (
  limits: RegulationLimits,
  metric: RegulationLimitMetric,
  areaSqm: number,
): DesignRatio => {
  const siteAreaSqm = limits.siteAreaSqm ? Number(limits.siteAreaSqm) : null
  const limit = limits.metrics.find((item) => item.metric === metric)
  const percent = siteAreaSqm ? (areaSqm / siteAreaSqm) * 100 : null
  const base = {metric, percent, areaSqm, siteAreaSqm}
  if (limit?.status !== 'CONFIRMED' || limit.maxAreaSqm === null) {
    return {...base, verdict: '확인필요'}
  }
  return {
    ...base,
    verdict: areaSqm <= Number(limit.maxAreaSqm) ? '적합' : '부적합',
  }
}
