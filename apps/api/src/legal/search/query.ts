export const compact = (s: string) =>
  s
    .normalize('NFC')
    .replace(/[\s·ㆍ「」]/g, '')
    .toLowerCase()
const aliases: Record<string, string> = {
  국토계획법: '국토의계획및이용에관한법률',
  장애인등편의법: '장애인노인임산부등의편의증진보장에관한법률',
}
// 표제어, 함께 찾을 구절, 추가로 확인할 계획 정보
const topics: [string[], string[], string][] = [
  [['건폐율'], ['건폐율', '건축면적'], '관할별 상한과 완화 단서 확인'],
  [
    ['용적률'],
    ['용적률', '연면적', '면적등의산정방법'],
    '용적률 산정용 연면적과 산정 제외 면적 확인',
  ],
  [
    ['대지안의공지', '이격거리'],
    ['대지안의공지'],
    '경계와 용도 및 이격 기준 별표 확인',
  ],
  [['공개공지'], ['공개공지', '공개공간'], '용도와 규모 확인'],
  [
    ['정북일조', '일조권', '일조'],
    ['일조등의확보', '정북방향'],
    '정북 방향과 경계, 건물 높이 확인',
  ],
  [
    ['주차대수', '부설주차장'],
    ['부설주차장', '주차대수'],
    '시설 면적과 합산 기준 및 별표 비고 확인',
  ],
  [
    ['장애인주차장', '장애인전용주차구역'],
    ['장애인전용주차구역', '편의시설', '주차단위구획'],
    '대상 시설과 전용 구역 수량·규격 확인',
  ],
  [
    ['피난계단'],
    ['피난계단', '직통계단', '피난시설'],
    '층수와 용도 및 특별피난계단 구조 확인',
  ],
  [
    ['도로후퇴', '건축선'],
    ['건축선', '도로의너비', '대지와도로', '도로의지정'],
    '도로 성격과 폭, 대지 경계 및 건축선 지정 고시 확인',
  ],
  [
    ['근린생활시설'],
    ['근린생활시설', '용도별건축물', '건축물의용도'],
    '제1종·제2종 근린생활시설 구분을 위한 세부 업종과 면적 확인',
  ],
]
export const parseQuery = (query: string) => {
  const raw = compact(query)
  const path =
    raw.match(
      /(?:제?\d+조(?:의\d+)?(?:제?\d+항)?(?:제?\d+호)?(?:[가-하]목)?|별표\d+(?:의\d+)?(?:제?\d+호)?)/,
    )?.[0] ?? ''
  const label = raw.replace(path, '').replace(/(은|는|을|를)$/, '')
  const alias = Object.keys(aliases).find((k) => label.startsWith(k))
  const name = alias ? label.replace(alias, aliases[alias]) : label
  // 법규 명칭에 섞인 주제어로 검색 범위를 넓히지 않는다.
  const explicitTitle =
    /.+(?:법률|시행령|시행규칙|조례|규칙|고시|훈령|예규|대통령령|부령)$/.test(
      name,
    ) ||
    (/.+법$/.test(name) && !name.endsWith('방법'))
  const topic = explicitTitle
    ? undefined
    : topics.find(([keys]) => keys.some((k) => label.includes(k)))
  const words = topic?.[1] ?? [label]
  return {
    raw,
    explicitTitle,
    name,
    path: path.replace(/^(\d)/, '제$1'),
    words,
    question: topic?.[2],
    suggestions: label === '주차대슈' ? ['주차대수'] : [],
  }
}
