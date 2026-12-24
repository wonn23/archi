import {splitArticleText} from '@/regulation-limits/articleText'
import {describe, expect, it} from 'vitest'

const SUNLIGHT =
  '① 법 제61조제1항과 영 제86조제1항에 따라 전용주거지역이나 일반주거지역 안에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. <개정 2024.12.26.>1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 당해 건축물 각 부분 높이 2분의 1 이상② 영 제86조제3항 단서에서 “건축조례로 정하는 거리”란 2.5미터 이상으로 한다.③ 영 제86조제3항제2호에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다. <개정 2022.8.18.>1. 채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 건축물 각 부분 높이의 1배(도시형생활주택의 경우에는 0.5배) 이상2. 제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물의 주된 개구부의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.5배) 이상'

/** 각 줄이 [깊이, 시작 문구]와 맞는지 본다. */
const expectLines = (
  lines: {level: number; text: string}[],
  expected: [number, string][],
) => {
  expect(lines.map(({level}) => level)).toEqual(expected.map(([l]) => l))
  expected.forEach(([, prefix], index) =>
    expect(lines[index].text.startsWith(prefix)).toBe(true),
  )
}

describe('splitArticleText', () => {
  it('항과 호에서 줄을 나눈다', () => {
    expectLines(splitArticleText(SUNLIGHT), [
      [0, '① 법 제61조제1항과 영'],
      [1, '1. 높이 10미터 이하인'],
      [1, '2. 높이 10미터를 초과하는'],
      [0, '② 영 제86조제3항 단서에서'],
      [0, '③ 영 제86조제3항제2호에'],
      [1, '1. 채광을 위한 창문 등이'],
      [1, '2. 제1호에도 불구하고 서로'],
    ])
  })

  it('개정 표시는 앞 항의 끝에 붙여 둔다', () => {
    const [first] = splitArticleText(SUNLIGHT)
    expect(first.text.endsWith('같다. <개정 2024.12.26.>')).toBe(true)
  })

  it('1.5미터 같은 소수와 개정 표시 안의 날짜는 호로 나누지 않는다', () => {
    const lines = splitArticleText(SUNLIGHT)
    expect(lines[1].text).toBe(
      '1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상',
    )
    expect(
      splitArticleText('① 다음과 같다. <개정 2014. 4. 15., 2016. 12. 30.>')
        .length,
    ).toBe(1)
  })

  it('항 앞의 도입 문장과 호·목을 나눈다(서울 제33조)', () => {
    const lines = splitArticleText(
      '시장이 정하는 최고높이는 다음 각 호와 같다.<개정 2017.9.21.> 1. 제1종전용주거지역 안에서는 8미터 이하(다음 각 목의 어느 하나에 해당하는 경우 제외)로 한다. 가. 1층의 바닥이 지표면으로부터 0.5미터를 넘는 건축물 나. 지붕의 경사가 3:10이상인 건축물 2. 상업지역은 시장이 지정·공고한다.',
    )
    expectLines(lines, [
      [0, '시장이 정하는'],
      [1, '1. 제1종전용'],
      [2, '가. 1층의 바'],
      [2, '나. 지붕의 경'],
      [1, '2. 상업지역은'],
    ])
  })

  it('항 번호가 바뀌면 호 번호를 1부터 다시 센다', () => {
    const lines = splitArticleText('① 가 같다. 1. 하나 2. 둘 ② 나 같다. 1. 셋')
    expect(lines.map(({level}) => level)).toEqual([0, 1, 1, 0, 1])
  })

  it('이어지지 않는 번호는 표지로 보지 않는다', () => {
    expect(splitArticleText('① 면적은 3. 4. 5. 이다').length).toBe(1)
    expect(splitArticleText('1. 하나 3. 셋').length).toBe(1)
  })

  it('이미 줄바꿈이 있는 법령 본문도 같은 규칙으로 나눈다', () => {
    const lines = splitArticleText(
      '① 허가권자는\n   정한다.\n1. 첫째\n2. 둘째\n② 다음과 같다.',
    )
    expect(lines.map(({level, text}) => [level, text])).toEqual([
      [0, '① 허가권자는 정한다.'],
      [1, '1. 첫째'],
      [1, '2. 둘째'],
      [0, '② 다음과 같다.'],
    ])
  })

  it('표지가 없으면 한 줄이고 빈 본문은 줄이 없다', () => {
    expect(splitArticleText('본문이다.')).toEqual([
      {level: 0, text: '본문이다.'},
    ])
    expect(splitArticleText('  ')).toEqual([])
  })

  it('부등호의 <는 개정 표시로 보지 않아 뒤의 표지를 삼키지 않는다', () => {
    const lines = splitArticleText('① 면적이 3 < 4 이다. 1. 하나 2. 둘')
    expect(lines.map(({level}) => level)).toEqual([0, 1, 1])
  })

  it('부등호의 < 뒤에 개정 표시가 있어도 개정 표시만 건너뛴다', () => {
    const lines = splitArticleText(
      '① 높이가 3 < 4 이다. <개정 2014. 4. 15.> 1. 하나 2. 둘',
    )
    expect(lines.map(({level}) => level)).toEqual([0, 1, 1])
    expect(lines[0].text.endsWith('<개정 2014. 4. 15.>')).toBe(true)
  })

  it('대괄호 개정 표시도 건너뛴다', () => {
    const lines = splitArticleText(
      '① 같다. [본조신설 2026. 12. 9.] 1. 하나 2. 둘',
    )
    expect(lines.map(({level}) => level)).toEqual([0, 1, 1])
  })

  it('뒤에 붙은 별표는 표의 칸마다 나뉜 원래 줄을 그대로 둔다', () => {
    const lines = splitArticleText(
      [
        '제34조 (대지 안의 공지)',
        '① 별표 4에서 정하는 거리 이상을 띄어야 한다.',
        '【별표 4】<개정 2025.12.26.>',
        '1. 건축선으로부터 띄어야 하는 거리',
        '▪공동주택',
        '- 아파트: 4m 이상',
        '- 연립주택: 2m 이상',
      ].join('\n'),
    )
    expect(lines.map(({level, text}) => `${level} ${text}`)).toEqual([
      '0 제34조 (대지 안의 공지)',
      '0 ① 별표 4에서 정하는 거리 이상을 띄어야 한다.',
      '0 【별표 4】<개정 2025.12.26.>',
      '0 1. 건축선으로부터 띄어야 하는 거리',
      '1 ▪공동주택',
      '2 - 아파트: 4m 이상',
      '2 - 연립주택: 2m 이상',
    ])
  })
})
