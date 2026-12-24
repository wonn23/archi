import type {Address, JusoSearchItem} from '@archi/types'

export const toAddress = (item: JusoSearchItem): Address => ({
  id: item.bdMgtSn,
  roadAddress: item.roadAddr,
  jibunAddress: item.jibunAddr,
  zipCode: item.zipNo,
  buildingName: item.bdNm ?? '',
  pnu: item.pnu,
})

export const addressText = ({roadAddress, jibunAddress}: Address) =>
  roadAddress || jibunAddress
