import type {ZoneInputs} from './zonePlans'
import type {Address} from '@archi/types'
import {create} from 'zustand'
import type {DesignValues} from './designValues'

interface ReviewSession {
  address: Address | null
  zoneInputs: ZoneInputs
  plan: DesignValues
  view: '검토 결과' | '원자료'
  expanded: string[]
  scroll: number
}

const key = 'archi.land-review.v1'
const empty = (address: Address | null): ReviewSession => ({
  address,
  zoneInputs: {},
  plan: {landUseNm: ''},
  view: '검토 결과',
  expanded: [],
  scroll: 0,
})

const restore = (): ReviewSession => {
  try {
    const {
      address,
      plan,
      view,
      expanded,
      scroll,
      zoneInputs = {},
    } = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (
      typeof address?.id === 'string' &&
      address.id &&
      (address.pnu === null || typeof address.pnu === 'string') &&
      typeof address.roadAddress === 'string' &&
      typeof address.jibunAddress === 'string' &&
      zoneInputs &&
      typeof zoneInputs === 'object' &&
      !Array.isArray(zoneInputs) &&
      Object.values(zoneInputs).every(
        (row) =>
          row &&
          typeof row === 'object' &&
          Object.values(row).every((value) => typeof value === 'string'),
      ) &&
      typeof plan?.landUseNm === 'string' &&
      Object.entries(plan).every(
        ([field, value]) =>
          field === 'landUseNm' || value === null || Number.isFinite(value),
      ) &&
      (view === '원자료' || view === '검토 결과') &&
      Array.isArray(expanded) &&
      expanded.every((item) => typeof item === 'string') &&
      Number.isFinite(scroll) &&
      scroll >= 0
    )
      return {address, plan, view, expanded, scroll, zoneInputs}
  } catch {
    // 저장소가 차단됐거나 이전 자료를 읽을 수 없으면 빈 검토로 시작한다.
  }
  return empty(null)
}

export const useReviewSession = create<ReviewSession>(() => restore())

// 서버 응답과 판정은 저장하지 않는다. 저장소를 쓸 수 없어도 메뉴 이동은 지원한다.
useReviewSession.subscribe((state) => {
  try {
    sessionStorage.setItem(key, JSON.stringify(state))
  } catch {
    // 브라우저가 저장을 허용하지 않으면 메모리에만 유지한다.
  }
})

export const sameSite = (current: Address, next: Address) =>
  current.pnu && next.pnu ? current.pnu === next.pnu : current.id === next.id

export const startReview = (address: Address) => {
  const {address: current} = useReviewSession.getState()
  useReviewSession.setState(
    current && sameSite(current, address) ? {address} : empty(address),
  )
}

export const resetReview = () => {
  useReviewSession.setState(empty(useReviewSession.getState().address))
}
