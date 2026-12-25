/** 시행령 제71조제1항의 호에서 용도지역마다 어느 별표를 보는지 읽는다. 별표 번호가 바뀌어도 따라가기 위함이다. */
import {normalizeText} from './annex'

export interface ZoneAnnexRef {
  zone: string
  /** 근거 호(예: '제71조제1항제4호') */
  article: string
  /** 별표의 path(예: '별표 5') */
  annexPath: string
  /** 건축할 수 있는 건축물을 적은 별표인지 */
  isAllowList: boolean
}

export const readZoneAnnexes = (
  provisions: readonly {path: string; text: string}[],
): ZoneAnnexRef[] =>
  provisions.flatMap(({path, text}) => {
    const match =
      /^\d+\.(\S+?지역)안에서건축할수(있|없)는건축물:별표(\d+)(의\d+)?에규정된건축물$/.exec(
        normalizeText(text),
      )
    return match
      ? [
          {
            zone: match[1]!,
            article: path,
            annexPath: `별표 ${match[3]}${match[4] ?? ''}`,
            isAllowList: match[2] === '있',
          },
        ]
      : []
  })
