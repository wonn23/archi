import {LawResponseError} from '@/common/errors/law.error'

/** 법제처에서 내려받은 별표 파일이나 그림 */
export interface LawFile {
  bytes: Buffer
  /** 파일 형식이자 확장자(HWP, PDF, GIF 등) */
  format: string
}

// 법제처는 BMP 그림에 .gif 이름을 붙여 보내기도 해, 앞머리로 알 수 있는 형식은 이름보다 앞머리를 믿는다
const SIGNATURES: readonly [string, string][] = [
  ['25504446', 'PDF'],
  ['47494638', 'GIF'],
  ['89504e47', 'PNG'],
  ['ffd8ff', 'JPG'],
  ['424d', 'BMP'],
]

/**
 * 내려받은 내용을 파일로 확인한다.
 * 없는 파일이면 법제처가 status 200으로 "파일이 없습니다"라는 HTML을 보내고, 이때는 파일 이름이 없다.
 * 조례 조문 속 그림도 이름이 빈 채로 오므로, 앞머리로 형식을 알 수 있으면 이름이 없어도 받는다.
 */
export const toLawFile = (bytes: Buffer, disposition: string): LawFile => {
  const head = bytes.subarray(0, 4).toString('hex')
  const known = SIGNATURES.find(([signature]) => head.startsWith(signature))
  const extension = /filename="[^"]*\.([a-z0-9]+)"/i.exec(disposition)?.[1]
  const format = known?.[1] ?? extension?.toUpperCase()
  LawResponseError.assert(
    format && bytes.length > 0,
    '법제처에서 파일을 받지 못했습니다',
  )
  return {bytes, format}
}
