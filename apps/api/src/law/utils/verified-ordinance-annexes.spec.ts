import {expect, it} from 'vitest'
import {verifiedAnnexText} from './verified-ordinance-annexes'

const file = (flSeq: string) => ({
  format: 'HWP',
  url: `https://www.law.go.kr/flDownload.do?gubun=ELIS&flSeq=${flSeq}`,
})

it('원본 파일과 대조한 별표의 글은 같은 시행본과 같은 파일에만 쓴다', () => {
  expect(verifiedAnnexText('2120867', '별표 24', [file('163373187')])).toMatch(
    /^\[별표 24\]/,
  )
  expect(verifiedAnnexText('2120867', '별표 24', [file('1')])).toBe('')
  expect(verifiedAnnexText('1', '별표 24', [file('163373187')])).toBe('')
})
