import type {ZoningDistrict} from '@/rule/regulation-limits/utils/zoning-districts'

/** 건축법 제43조제1항제1호부터 제3호까지의 대상 지역. 제4호의 지정·공고 지역은 대지 정보로 알 수 없다. */
const TARGET_ZONES = new Set<string>([
  '제1종일반주거지역',
  '제2종일반주거지역',
  '제3종일반주거지역',
  '준주거지역',
  '중심상업지역',
  '일반상업지역',
  '근린상업지역',
  '유통상업지역',
  '준공업지역',
] satisfies ZoningDistrict[])

export const isTargetZone = (name: string): boolean => TARGET_ZONES.has(name)
