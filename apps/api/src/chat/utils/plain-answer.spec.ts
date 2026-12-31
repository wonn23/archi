import {describe, expect, it} from 'vitest'
import {toPlainAnswer} from './plain-answer'

describe('toPlainAnswer', () => {
  it('제목은 굵은 글씨로, 표는 목록으로 바꾸고 구분선은 뺀다', () => {
    const text = [
      '결론 [1]',
      '',
      '---',
      '',
      '### 1. **공지** 기준',
      '| 용도 | 거리 |',
      '|------|:----:|',
      '| 다세대주택 | **1m 이상** [6] |',
      '> 참고',
    ].join('\n')
    expect(toPlainAnswer(text)).toBe(
      [
        '결론 [1]',
        '',
        '**1. 공지 기준**',
        '- 용도 · 거리',
        '- 다세대주택 · **1m 이상** [6]',
        '참고',
      ].join('\n'),
    )
  })

  it('목록, 굵은 글씨, 부등호가 있는 줄글은 그대로 둔다', () => {
    const text = '- 높이 > 10m: **2분의 1** 이상\n1. 다음'
    expect(toPlainAnswer(text)).toBe(text)
  })
})
