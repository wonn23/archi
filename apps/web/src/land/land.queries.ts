import type {
  LandCharacteristic,
  LandCharacteristicsQuery,
  LandRegister,
  LandRegistersQuery,
  LandUseActivitiesQuery,
  LandUseActivity,
  LandUseLaw,
  LandUseLawsQuery,
  LandUsePlan,
  LandUsePlansQuery,
  LandUseRegulation,
  LandUseRegulationsQuery,
} from '@archi/types'
import {useQuery} from '@tanstack/react-query'
import {uniq} from './landFormat'
import {postApi} from '@/lib/api'

// 조회는 외부 API 응답이 바뀌지 않는 한 같은 결과라, 실패해도 다시 묻지 않고 바로 오류를 보여 준다.
const RETRY = false

export function useLandCharacteristicQuery(pnu: string | null) {
  return useQuery({
    queryKey: ['land-characteristics', pnu],
    queryFn: () =>
      postApi<LandCharacteristic>('/api/land-characteristics', {
        pnu: pnu!,
      } satisfies LandCharacteristicsQuery),
    enabled: !!pnu,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: RETRY,
  })
}

export function useLandUsePlansQuery(pnu: string | null) {
  return useQuery({
    queryKey: ['land-use-plans', pnu],
    queryFn: () =>
      postApi<LandUsePlan[]>('/api/land-use-plans', {
        pnu: pnu!,
      } satisfies LandUsePlansQuery),
    enabled: !!pnu,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: RETRY,
  })
}

export function useLandRegisterQuery(pnu: string | null) {
  return useQuery({
    queryKey: ['land-registers', pnu],
    queryFn: () =>
      postApi<LandRegister>('/api/land-registers', {
        pnu: pnu!,
      } satisfies LandRegistersQuery),
    enabled: !!pnu,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: RETRY,
  })
}

/** 토지이용규제 조회에 넘길 시군구코드(PNU 앞 5자리)와 지역지구코드 목록. 토지이용계획 조회가 끝나야 정해진다. */
export function useRegulationTarget(pnu: string | null) {
  const plans = useLandUsePlansQuery(pnu)
  const areaCd = pnu ? pnu.slice(0, 5) : null
  const ucodeList = plans.data
    ? uniq(plans.data.map((plan) => plan.prposAreaDstrcCode))
    : null
  return {plans, areaCd, ucodeList}
}

export function useLandUseLawsQuery(
  areaCd: string | null,
  ucodeList: string[] | null,
) {
  return useQuery({
    queryKey: ['land-use-laws', areaCd, ucodeList],
    queryFn: () =>
      postApi<LandUseLaw[]>('/api/land-use-laws', {
        areaCd: areaCd!,
        ucodeList: ucodeList!,
      } satisfies LandUseLawsQuery),
    enabled: !!areaCd && !!ucodeList?.length,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: RETRY,
  })
}

export function useLandUseRegulationsQuery(
  areaCd: string | null,
  ucodeList: string[] | null,
  landUseNm: string,
) {
  return useQuery({
    queryKey: ['land-use-regulations', areaCd, ucodeList, landUseNm],
    queryFn: () =>
      postApi<LandUseRegulation[]>('/api/land-use-regulations', {
        areaCd: areaCd!,
        ucodeList: ucodeList!,
        landUseNm,
      } satisfies LandUseRegulationsQuery),
    enabled: !!areaCd && !!ucodeList?.length && !!landUseNm,
    staleTime: Infinity,
    retry: RETRY,
  })
}

export function useLandUseActivitiesQuery(landUseNm: string) {
  return useQuery({
    queryKey: ['land-use-activities', landUseNm],
    queryFn: () =>
      postApi<LandUseActivity[]>('/api/land-use-activities', {
        landUseNm,
      } satisfies LandUseActivitiesQuery),
    enabled: !!landUseNm,
    staleTime: Infinity,
    retry: RETRY,
  })
}
