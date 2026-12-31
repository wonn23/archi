import {describe, expect, it} from 'vitest'
import {DELETED_HASH, type ProvisionContent} from './provision-draft'
import {
  findSkippedNumbers,
  pickAnnexText,
  splitAnnexText,
  splitBundledContent,
} from './split-bundled-annex'

const BUNDLE = `## [별표 1] <개정 2015. 5. 6.,

2021. 12. 31.> 제1종전용주거지역안에서 건축할 수 있는 건축물(제32조 관련)

1. 「건축법 시행령」 별표 1 제1호의 단독주택

■ 가시 도시계획 조례 **[별표 2]** <개정 2015. 6. 24.>

**준주거지역 안에서 건축할 수 없는 건축물**

<table>
<tr><th>구분</th><th>기준</th></tr>
<tr><td>[별표 5] 숙박시설</td><td>30미터<br>이내</td></tr>
</table>

〔별표 2의2) 삭제 <2020.1.1.>

[별지 제1호 서식]

서약서

【별표 3】신설 <2024. 1. 1.>

대지 안의 공지
[그림]`

const FILE = {format: 'HWP', url: 'u', storagePath: 'p', sha256: 'a'}

const toContent = (path: string, sha256 = 'a'): ProvisionContent => ({
  path,
  title: '[별표 1~3]',
  body: '',
  items: [],
  files: [{...FILE, sha256}],
  contentHash: 'bundle',
})

const pathsOf = (items: {path: string}[]) => items.map(({path}) => path)

describe('splitAnnexText', () => {
  it('별표 제목 줄에서만 나누고, 인용과 표 안의 번호와 별지 서식은 별표로 보지 않는다', () => {
    const sections = splitAnnexText(BUNDLE)
    expect(pathsOf(sections)).toEqual([
      '별표 1',
      '별표 2',
      '별표 2의2',
      '별표 3',
    ])
    expect(sections[1]?.text).toContain('[별표 5] 숙박시설')
    expect(sections.some(({text}) => text.includes('서약서'))).toBe(false)
  })

  it('괄호 없이 번호만 적은 줄도 제목으로 본다', () => {
    const text = '**별표 1**\n수수료\n별표 2\n별표 1에 따른 공지'
    expect(splitAnnexText(text)).toEqual([
      {path: '별표 1', text: '**별표 1**\n수수료'},
      {path: '별표 2', text: '별표 2\n별표 1에 따른 공지'},
    ])
  })

  it('같은 번호가 이어서 나오면 한 별표로 합친다', () => {
    const text = '[별표 1]\n가\n[별표 2]\n나\n[별표 2]\n다'
    expect(splitAnnexText(text)[1]).toEqual({
      path: '별표 2',
      text: '[별표 2]\n나\n[별표 2]\n다',
    })
  })

  it.each([
    ['별표가 하나', '[별표 1]\n가'],
    ['번호가 차례대로 커지지 않음', '[별표 2]\n가\n[별표 1]\n나'],
  ])('%s이면 나누지 않는다', (_, text) => {
    expect(splitAnnexText(text)).toEqual([])
  })
})

describe('pickAnnexText', () => {
  it('묶음 파일에서 그 별표의 글만 고르고, 없으면 글을 그대로 준다', () => {
    expect(pickAnnexText(BUNDLE, '별표 1')).not.toContain('준주거지역')
    expect(pickAnnexText(BUNDLE, '별표 1~3')).toBe(BUNDLE)
    expect(pickAnnexText('[별표 1]\n가', '별표 1')).toBe('[별표 1]\n가')
  })

  it('묶음에 제목이 없는 별표는 저장한 본문을 준다', () => {
    expect(pickAnnexText(BUNDLE, '별표 7', '[그림]')).toBe('[그림]')
    expect(pickAnnexText('가', '별표 7', '[그림]')).toBe('가')
  })
})

describe('splitBundledContent', () => {
  it('별표마다 제목과 글을 나누고 같은 파일을 가리킨다', () => {
    const contents = splitBundledContent(toContent('별표 1~3'), BUNDLE, [])
    expect(contents.map(({title}) => title)).toEqual([
      '[별표 1] 제1종전용주거지역안에서 건축할 수 있는 건축물(제32조 관련)',
      '[별표 2] 준주거지역 안에서 건축할 수 없는 건축물',
      '[별표 2의2] 삭제 <2020.1.1.>',
      '[별표 3] 대지 안의 공지',
    ])
    expect(contents[1]?.body).toContain('구분 | 기준\n')
    expect(contents[1]?.body).toContain('[별표 5] 숙박시설 | 30미터 이내')
    expect(contents[1]?.files).toEqual([FILE])
    expect(contents[2]).toMatchObject({
      body: '',
      files: [],
      contentHash: DELETED_HASH,
    })
  })

  it('신설한 뒤 삭제한 별표도 삭제로 본다', () => {
    const text = '[별표 1]\n가\n[별표 2] 신설 <2014.11.25.> 삭제 <2024.05.17.>'
    const [, deleted] = splitBundledContent(toContent('별표'), text, [])
    expect(deleted?.contentHash).toBe(DELETED_HASH)
  })

  it.each([
    [
      '[별표 2] 과징금의 금액\n\n삭제 <2019.11.8., 조례1264호>',
      '[별표 2] 과징금의 금액 삭제 <2019.11.8., 조례1264호>',
    ],
    [
      '[별표 2] 과태료의 부과기준 삭제 <2019.11.8.>',
      '[별표 2] 과태료의 부과기준 삭제 <2019.11.8.>',
    ],
  ])('이름을 둔 채 삭제라고 적은 별표도 삭제로 본다', (text, title) => {
    const [, deleted] = splitBundledContent(
      toContent('별표'),
      `[별표 1]\n가\n${text}`,
      [],
    )
    expect(deleted).toMatchObject({title, contentHash: DELETED_HASH})
  })

  it('일부 항목만 삭제한 별표는 삭제로 보지 않는다', () => {
    const text = '[별표 1]\n가\n[별표 2] 수수료\n1. 삭제 <2019.11.8.>'
    const [, annex] = splitBundledContent(toContent('별표'), text, [])
    expect(annex?.contentHash).not.toBe(DELETED_HASH)
  })

  it('겹친 닫는 괄호와 줄이 나뉜 제목을 바로 읽고, 본문의 꾸밈 기호를 뺀다', () => {
    const text = [
      '[별표 1]〈개정 2007.1.3. 2012.2.22.>〉',
      '**자연취락지구**',
      '*(제28조 관련)*',
      '거리\\* 600\\*600',
      '[별표 2]',
      '주택호수 등에 따른',
      '도로의 너비',
      '$a*b*c$',
    ].join('\n')
    const contents = splitBundledContent(toContent('별표'), text, [])
    expect(contents.map(({title}) => title)).toEqual([
      '[별표 1] 자연취락지구',
      '[별표 2] 주택호수 등에 따른 도로의 너비',
    ])
    expect(contents[0]?.body).toContain('(제28조 관련)\n거리* 600*600')
    expect(contents[0]?.body).not.toContain('*(제28조')
    expect(contents[1]?.body).toContain('$a*b*c$')
  })

  it('다른 별표만 바뀐 묶음 파일이면 글이 같은 별표의 해시는 그대로다. 그림이 든 별표는 바뀐 것으로 본다', () => {
    const before = splitBundledContent(toContent('별표 1~3'), BUNDLE, [])
    const after = splitBundledContent(
      toContent('별표 1~3', 'b'),
      BUNDLE.replace('30미터', '50미터'),
      [],
    )
    const changed = after
      .filter((item, index) => item.contentHash !== before[index]?.contentHash)
      .map(({path}) => path)
    expect(changed).toEqual(['별표 2', '별표 3'])
  })

  it('따로 올라온 별표는 묶음에서 꺼내지 않는다', () => {
    const contents = splitBundledContent(toContent('별표 1'), BUNDLE, [
      '별표 2',
      '별표 2-2',
    ])
    expect(pathsOf(contents)).toEqual(['별표 1', '별표 3'])
  })

  it('묶음이 아니거나 파일에 그 별표가 없으면 그대로 둔다', () => {
    const single = toContent('별표 1')
    expect(splitBundledContent(single, '[별표 1]\n가', [])).toEqual([single])
    const mismatched = toContent('별표 7')
    expect(splitBundledContent(mismatched, BUNDLE, [])).toEqual([mismatched])
  })
})

describe('findSkippedNumbers', () => {
  it('차례에서 빠진 번호를 찾는다', () => {
    expect(findSkippedNumbers(['별표 1', '별표 2의2', '별표 5'])).toEqual([
      3, 4,
    ])
    expect(findSkippedNumbers(['별표 4'])).toEqual([])
  })
})
