/** juso.go.kr 주소 항목을 Address로 바꾸고 PNU를 만든다. */
import type {Address} from '@archi/types'
import {GeneralError} from 'fejl'

export interface JusoItem {
  bdMgtSn: string
  roadAddr: string
  jibunAddr: string
  zipNo: string
  bdNm: string
  admCd: string
  mtYn: string
  lnbrMnnm: string
  lnbrSlno: string
}

function lotNumber(value: string): string {
  GeneralError.assert(/^\d+$/.test(value.trim()), `잘못된 번지: ${value}`)
  return String(Number(value)).padStart(4, '0')
}

export function toPnu(item: Pick<JusoItem, 'admCd' | 'mtYn' | 'lnbrMnnm' | 'lnbrSlno'>): string {
  // bdMgtSn 앞자리는 옛 지번일 수 있어 쓰지 않는다.
  const land = item.mtYn === '1' ? '2' : '1' // API: 대지 0/산 1, PNU: 대지 1/산 2
  const pnu = `${item.admCd}${land}${lotNumber(item.lnbrMnnm)}${lotNumber(item.lnbrSlno)}`
  GeneralError.assert(/^\d{19}$/.test(pnu), `잘못된 PNU: ${pnu}`)
  return pnu
}

export function toAddress(item: JusoItem): Address {
  return {
    id: item.bdMgtSn,
    roadAddress: item.roadAddr,
    jibunAddress: item.jibunAddr,
    zipCode: item.zipNo,
    buildingName: item.bdNm,
    pnu: toPnu(item),
  }
}
