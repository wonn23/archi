import type {Address as PostcodeResult} from 'react-daum-postcode'
import type {Address} from './Address.interface'

/** 법정동코드(10) + 대지 1/산 2 + 본번(4) + 부번(4). 지번을 읽을 수 없으면 null. */
export function toPnu(bcode: string, jibunAddress: string): string | null {
  const lot = jibunAddress.trim().match(/\s(산)?\s*(\d{1,4})(?:-(\d{1,4}))?$/)
  if (!lot || !/^\d{10}$/.test(bcode)) return null
  const [, mountain, main, sub = '0'] = lot
  return `${bcode}${mountain ? '2' : '1'}${main.padStart(4, '0')}${sub.padStart(4, '0')}`
}

export function toAddress(data: PostcodeResult): Address {
  // 도로명과 지번이 1:1이 아니면 선택하지 않은 쪽은 비어 있고 auto* 값에 대표 주소가 들어온다.
  const jibunAddress = data.jibunAddress || data.autoJibunAddress
  return {
    id: data.buildingCode,
    roadAddress: data.roadAddress || data.autoRoadAddress,
    jibunAddress,
    zipCode: data.zonecode,
    buildingName: data.buildingName,
    pnu: toPnu(data.bcode, jibunAddress),
  }
}
