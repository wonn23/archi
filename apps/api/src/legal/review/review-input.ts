import type {LegalReviewRequest} from '@archi/types'
import type {Catalog} from './catalog'

export const normalizeNames = (value: unknown) =>
  Array.isArray(value)
    ? value.map((name: unknown) =>
        typeof name === 'string' ? name.normalize('NFC').trim() : name,
      )
    : value

export const reviewZones = (
  request: LegalReviewRequest,
  routes: Catalog['routes'],
) => {
  const {zones, zoneAreasM2} = request
  const {A, B} = routes
  const input = (zones ?? []).map((value) => {
    const name = value.normalize('NFC').trim()
    return name === A.zone ? 'A' : name === B.zone ? 'B' : name
  })
  const keys = [...new Set(input)]
  const ambiguous = keys.length !== input.length
  const paired =
    keys.length > 0 && !ambiguous && zoneAreasM2?.length === keys.length
  // 명칭만 정규화하고 입력 순번을 유지한다. 부분 대응은 산정 근거로 쓰지 않는다.
  const areas = paired
    ? keys.map((zone, i) => ({zone, areaM2: zoneAreasM2[i]}))
    : null
  return {
    keys,
    areas,
    needsAreas: input.length > 1 || zoneAreasM2 != null,
    historyEligible: input.length === 1 && input[0] === '계획관리지역',
  }
}
