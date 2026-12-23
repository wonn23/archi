/** 토지이음 법령정보를 화면·Excel이 쓰는 형태로 바꾼다. */
import type {EumLaw, LandUseLaw} from '@archi/types'
import {isEqual, uniqWith} from 'lodash'

export const toLandUseLaws = (items: EumLaw[]): LandUseLaw[] => {
  const laws = items.map(({ucode, uname, lawContents, lawLevel, lawFullCode}) => ({
    ucode,
    uname,
    lawContents,
    lawLevel: String(lawLevel),
    lawFullCd: lawFullCode,
  }))
  // 한 조문이 항별로 나뉘어 오면 법령명과 조 제목이 되풀이된다(국토계획법 시행령 제83조 등). 완전히 같은 항목만 하나로 줄인다.
  return uniqWith(laws, isEqual)
}
