import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import CURRENT from './경기도-파주시'

/** 2027-01-01에 시행되는 개정본. 부설주차장 설치기준 별표가 현행본과 같음을 2026-12-23 법제처 원문으로 확인했다. */
export default defineParkingStandard({
  ...CURRENT,
  serialNo: '2177255',
  promulgationNo: '2428',
  effectiveFrom: '2027-01-01',
  effectiveTo: undefined,
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2177255',
})
