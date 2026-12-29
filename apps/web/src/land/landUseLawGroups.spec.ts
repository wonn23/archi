import type {LandUseLaw} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {groupLandUseLaws} from './landUseLawGroups'

const law = (
  lawFullCd: string,
  lawLevel: string,
  lawContents: string,
  ucode = 'UQA122',
): LandUseLaw => ({
  ucode,
  uname: `${ucode} 이름`,
  lawFullCd,
  lawLevel,
  lawContents,
})

const labels = (laws: LandUseLaw[]) =>
  groupLandUseLaws(laws).flatMap(({articles}) =>
    articles.map(({label}) => label),
  )

describe('groupLandUseLaws', () => {
  it('지역지구와 조문별로 묶고, 받은 순서를 지킨다', () => {
    const zones = groupLandUseLaws([
      law(
        '00000000009294000560000000000000',
        '0',
        '국토의 계획 및 이용에 관한 법률 제56조',
      ),
      law('00000000009294000560000000000000', '1', '제56조(개발행위의 허가)'),
      law('00000000009294000560001000000000', '2', '① 첫째 항'),
      law(
        '00000000009294000830000000000000',
        '0',
        '국토의 계획 및 이용에 관한 법률 제83조',
      ),
      law(
        '00000000009294000830000000000000',
        '1',
        '제83조(적용 배제) 다음 각 호의 규정',
      ),
      law(
        '00000000009294000560000000000000',
        '0',
        '국토의 계획 및 이용에 관한 법률 제56조',
        'UQA130',
      ),
    ])
    expect(zones.map(({ucode, articles}) => [ucode, articles.length])).toEqual([
      ['UQA122', 2],
      ['UQA130', 1],
    ])
    const [first] = zones[0].articles
    expect(first).toMatchObject({
      lawName: '국토의 계획 및 이용에 관한 법률',
      label: '제56조(개발행위의 허가)',
      isOrdinance: false,
    })
    expect(first.lines.map(({lawContents}) => lawContents)).toEqual([
      '제56조(개발행위의 허가)',
      '① 첫째 항',
    ])
    expect(zones[0].articles[1].label).toBe('제83조(적용 배제)')
  })

  it('제7조와 제7조의2를 나누고, 제목 안의 괄호를 끝까지 읽는다', () => {
    expect(
      labels([
        law('00000000006335000070000000000000', '0', '공장법 시행규칙 제7조'),
        law(
          '00000000006335000070000000000000',
          '1',
          '제7조(승인(변경 포함)의 절차) 본문(괄호)',
        ),
        law(
          '00000000006335000070200000000000',
          '0',
          '공장법 시행규칙 제7조의2',
        ),
        law('00000000006335000070200000000000', '1', '제7조의2(변경신고)'),
      ]),
    ).toEqual(['제7조(승인(변경 포함)의 절차)', '제7조의2(변경신고)'])
  })

  it('별표 제목에서 개정일과 관련 조문을 빼고, 글자 그림 표는 번호만 보여 준다', () => {
    expect(
      labels([
        law(
          '00000000009419100050000000000000',
          '0',
          '국토계획법 시행령 별표 5',
        ),
        law(
          '00000000009419100050000000000000',
          '1',
          '[별표 5] <개정 2023. 5. 15.> 건축할 수 있는 건축물(제71조제1항제4호관련)',
        ),
        law(
          '00000000002351100010200000000000',
          '0',
          '공장법 시행령 별표 1 의2',
        ),
        law('00000000002351100010200000000000', '1', '┌──┐\n│표│\n└──┘'),
      ]),
    ).toEqual(['별표 5(건축할 수 있는 건축물)', '별표 1의2'])
  })

  it('조례를 구분하고 자치법규 주소로 연결한다', () => {
    const [{articles}] = groupLandUseLaws([
      law(
        '47150070020090000340000000000000',
        '0',
        '김천시 도시계획 조례 제34조',
      ),
      law('47150070020090000340000000000000', '1', '제34조(건축제한) \n\n본문'),
    ])
    expect(articles[0]).toMatchObject({
      lawName: '김천시 도시계획 조례',
      label: '제34조(건축제한)',
      isOrdinance: true,
      href: `https://www.law.go.kr/자치법규/${encodeURIComponent('김천시 도시계획 조례')}/제34조`,
    })
  })

  it('부칙은 같은 법령의 다른 조문에서 법령명을 찾고 본문을 남긴다', () => {
    const [{articles}] = groupLandUseLaws([
      law(
        '00000000010619000080000000000000',
        '0',
        '교육환경 보호에 관한 법률 제8조',
      ),
      law(
        '00000000010619200020000000000000',
        '0',
        '제2조(기존 시설에 관한 경과조치) 이 법 시행 당시',
      ),
    ])
    expect(articles[1]).toMatchObject({
      lawName: '교육환경 보호에 관한 법률',
      label: '부칙2(기존 시설에 관한 경과조치)',
    })
    expect(articles[1].lines).toHaveLength(1)
  })

  it('조문 번호를 읽지 못하면 받은 글을 그대로 보여 준다', () => {
    expect(
      labels([law('00000000000001000010000000000000', '0', '알 수 없는 형식')]),
    ).toEqual(['알 수 없는 형식'])
  })
})
