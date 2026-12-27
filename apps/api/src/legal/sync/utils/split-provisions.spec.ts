import type {LawArticle} from '@/legal/law-open-api/utils/law-document'
import type {OrdinanceBody} from '@/legal/law-open-api/utils/ordinance-document'
import {describe, expect, it} from 'vitest'
import type {Provision, ProvisionSplit} from '@/legal/document/utils/provision'
import {toLawProvisions, toOrdinanceProvisions} from './split-provisions'
import {
  ACT_285937,
  ACT_286805,
  ACT_286981,
  DECREE_288857,
  DECREE_292103,
  DECREE_ARTICLES,
} from './split-provisions.fixtures'

const splitLaw = (articles: LawArticle[]) =>
  toLawProvisions({조문: {조문단위: articles}})

const ordinanceArticle = (
  조문번호: string,
  조제목: string,
  조내용: string,
): NonNullable<OrdinanceBody['조문']> => ({
  조: {조문번호, 조문여부: 'Y', 조제목, 조내용},
})

const at = ({provisions}: ProvisionSplit, path: string): Provision => {
  const found = provisions.find((provision) => provision.path === path)
  if (!found) throw new Error(`${path}가 없습니다`)
  return found
}

const paths = ({provisions}: ProvisionSplit) => provisions.map(({path}) => path)

/** 두 버전에서 추가·수정·삭제된 path */
const changedPaths = (before: LawArticle[], after: LawArticle[]) => {
  const hashes = (articles: LawArticle[]) =>
    new Map(
      splitLaw(articles).provisions.map(({path, contentHash}) => [
        path,
        contentHash,
      ]),
    )
  const [old, next] = [hashes(before), hashes(after)]
  return [...new Set([...old.keys(), ...next.keys()])].filter(
    (path) => old.get(path) !== next.get(path),
  )
}

describe('toLawProvisions', () => {
  const decree = splitLaw(DECREE_ARTICLES)

  it('시행령 제84조를 항·호로 나누고 상위 행을 가리킨다', () => {
    expect(at(decree, '제84조제1항제4호')).toMatchObject({
      kind: '호',
      text: '4. 제2종일반주거지역 : 60퍼센트 이하',
      parentPath: '제84조제1항',
      isDeleted: false,
    })
    const paragraph = at(decree, '제84조제1항')
    expect(paragraph.parentPath).toBe('제84조')
    // 항의 글에 아래 호의 글을 넣지 않는다
    expect(paragraph.text).not.toContain('60퍼센트')
    expect(at(decree, '제84조').title).toBe('용도지역안에서의 건폐율')
  })

  it('항 없이 호만 있는 조는 호의 상위가 조다', () => {
    expect(at(decree, '제3조제1호').parentPath).toBe('제3조')
  })

  it('삭제된 조를 표시한다', () => {
    expect(at(decree, '제8조')).toMatchObject({
      text: '제8조 삭제 <2009.8.5>',
      isDeleted: true,
    })
  })

  it('가지번호가 붙은 조·호와 목의 경로를 만든다', () => {
    const split = splitLaw([
      {
        조문번호: '84',
        조문가지번호: '2',
        조문여부: '조문',
        조문제목: '특례',
        조문내용: '제84조의2(특례)',
        항: {
          항번호: '①',
          항내용: '① 다음 각 호',
          호: {
            호번호: '4의2.',
            호내용: '4의2. 다음 각 목',
            목: {목번호: '가.', 목내용: '가. 공장'},
          },
        },
      },
    ])
    expect(paths(split)).toEqual([
      '제84조의2',
      '제84조의2제1항',
      '제84조의2제1항제4호의2',
      '제84조의2제1항제4호의2가목',
    ])
  })

  it('장·절 제목, 별표, 별지 서식, 부칙을 한 행씩 넣는다', () => {
    const split = toLawProvisions({
      조문: {
        조문단위: [
          {조문번호: '1', 조문여부: '전문', 조문내용: '제1장 총칙'},
          {
            조문번호: '1',
            조문여부: '전문',
            조문내용: '제1절의2 삭제 <2024.2.6>',
          },
          {
            조문번호: '1',
            조문여부: '조문',
            조문내용: '제1조(목적) 이 영은',
          },
        ],
      },
      별표: {
        별표단위: [
          {
            별표키: '000102E',
            별표번호: '0001',
            별표가지번호: '02',
            별표구분: '별표',
            별표제목: '기준',
            별표내용: [['1. 하나', '2. 둘']],
            별표서식파일링크: '/LSW/flDownload.do?flSeq=1',
          },
          {별표키: '000100F', 별표번호: '0001', 별표구분: '서식'},
        ],
      },
      부칙: {
        부칙단위: {
          부칙키: '1',
          부칙내용: [['부칙 <제1호,2002.12.26>', '①시행한다.']],
        },
      },
    })
    expect(paths(split)).toEqual([
      '제1장',
      '제1장제1절의2',
      '제1조',
      '별표 1의2',
      '별지 제1호서식',
      '부칙 1',
    ])
    expect(at(split, '제1장제1절의2')).toMatchObject({
      kind: '절',
      parentPath: '제1장',
      isDeleted: true,
    })
    // 조의 상위 행은 장·절로 두지 않는다
    expect(at(split, '제1조')).toMatchObject({
      parentPath: null,
    })
    expect(at(split, '부칙 1')).toMatchObject({
      title: '부칙 <제1호,2002.12.26>',
      text: '부칙 <제1호,2002.12.26>\n①시행한다.',
    })
    expect(at(split, '별표 1의2')).toMatchObject({
      text: '1. 하나\n2. 둘',
      files: [
        {
          format: 'HWP',
          url: 'https://www.law.go.kr/LSW/flDownload.do?flSeq=1',
        },
      ],
    })
  })

  it('실제 개정본끼리 비교하면 바뀐 조문만 다르다', () => {
    expect(changedPaths(DECREE_288857, DECREE_292103)).toEqual([
      '제4조의4제3항',
    ])
    expect(changedPaths(ACT_286981, ACT_285937)).toEqual(['제56조제3항'])
    expect(changedPaths(ACT_285937, ACT_286805)).toEqual([
      '제58조제1항제1호',
      '제59조제2항제6호',
    ])
  })
})

describe('toOrdinanceProvisions', () => {
  it('김천시 제59조처럼 항 없이 호만 있는 조를 나눈다', () => {
    const split = toOrdinanceProvisions({
      조문: ordinanceArticle(
        '005900',
        '용도지역안에서의 건폐율',
        '제59조(용도지역안에서의 건폐율) 영 제84조제1항의 규정에 따라 용도지역안에서의 건폐율은 다음 각 호와 같다. <개정 2013.4.10>\n3. 제1종일반주거지역 : 60퍼센트 이하\n4. 제2종일반주거지역 : 60퍼센트 이하\n',
      ),
    })
    expect(paths(split)).toEqual(['제59조', '제59조제3호', '제59조제4호'])
    expect(at(split, '제59조제4호')).toMatchObject({
      text: '4. 제2종일반주거지역 : 60퍼센트 이하',
      parentPath: '제59조',
    })
    expect(at(split, '제59조').text).toBe(
      '제59조(용도지역안에서의 건폐율) 영 제84조제1항의 규정에 따라 용도지역안에서의 건폐율은 다음 각 호와 같다. <개정 2013.4.10>',
    )
  })

  it('김천시 제64조처럼 항 아래 호가 있는 조를 나눈다', () => {
    const split = toOrdinanceProvisions({
      조문: ordinanceArticle(
        '006400',
        '용도지역안에서의 용적률',
        '제64조(용도지역안에서의 용적률)\n① 영 제85조제1항의 규정에 따라 다음 각 호와 같다.\n4. 제2종일반주거지역 : 250퍼센트 이하 <단서삭제 2007.3.2>\n② 제1항에도 불구하고 다음 각 호의 경우\n1. 다음 각 목\n가. 공장\n1) 증축\n번호 없는 줄\n2. 삭제 <2020.12.21.>',
      ),
    })
    expect(at(split, '제64조제1항제4호').parentPath).toBe('제64조제1항')
    expect(at(split, '제64조').text).toBe('제64조(용도지역안에서의 용적률)')
    // 목 아래 번호와 번호 없는 줄은 앞 행에 이어 붙인다
    expect(at(split, '제64조제2항제1호가목').text).toBe(
      '가. 공장\n1) 증축\n번호 없는 줄',
    )
    expect(at(split, '제64조제2항제2호').isDeleted).toBe(true)
  })

  it('경로가 겹치는 조는 나누지 않고 전체 글을 한 행에 넣는다', () => {
    const split = toOrdinanceProvisions({
      조문: ordinanceArticle(
        '000700',
        '기준',
        '제7조(기준) 다음과 같다.\n1. 하나\n1. 다시 하나',
      ),
    })
    expect(split.unsplitPaths).toEqual(['제7조'])
    expect(split.provisions).toHaveLength(1)
    expect(at(split, '제7조').text).toBe(
      '제7조(기준) 다음과 같다.\n1. 하나\n1. 다시 하나',
    )
  })

  it('별표는 구분이 서식이어도 제목의 번호로 경로를 정하고, 별지 서식과 구분한다', () => {
    const annex = (별표번호: string, 별표제목: string, 별표구분 = '서식') => ({
      별표번호,
      별표가지번호: '00',
      별표구분,
      별표제목,
      별표첨부파일구분: 'hwp',
      별표첨부파일명: 'http://www.law.go.kr/flDownload.do?flSeq=1',
    })
    const split = toOrdinanceProvisions({
      별표: {
        별표단위: [
          annex('0009', '[별표 12] 일반공업지역에서 건축할 수 있는 건축물'),
          annex('0022', '［별표 22의 2］보호취락지구'),
          annex('0023', '[별표 1~24]'),
          annex('0001', '개발행위허가 기준(제30조 관련)', '별표'),
          annex('0028', '별지 제1호서식 청렴서약서(위원용)'),
          annex('0029', '별지서식(서약서)'),
        ],
      },
    })
    expect(paths(split)).toEqual([
      '별표 12',
      '별표 22의2',
      '별표 1~24',
      '별표 1',
      '별지 제1호서식',
      '서식 29',
    ])
    // 글이 없고 파일만 있으면 빈 문자열로 두고 파일 주소를 남긴다
    expect(at(split, '별표 12')).toMatchObject({
      text: '',
      files: [
        {
          format: 'HWP',
          url: 'https://www.law.go.kr/flDownload.do?flSeq=1',
        },
      ],
    })
  })

  it('별표만 원본 파일 대조 여부를 두고, 파일에서 옮긴 별표는 대조한 것으로 적는다', () => {
    const annex = (별표번호: string, 별표구분: string, 별표내용: string) => ({
      별표번호,
      별표가지번호: '00',
      별표구분,
      별표제목: `[${별표구분 === '별표' ? '별표' : '별지'} ${Number(별표번호)}] 제목`,
      별표내용,
      별표첨부파일구분: 'HWP',
      별표첨부파일명:
        'http://www.law.go.kr/flDownload.do?gubun=ELIS&flSeq=163373187',
    })
    const split = toOrdinanceProvisions({
      자치법규기본정보: {자치법규일련번호: '2120867'},
      조문: {조: [{조문번호: '000100', 조문여부: 'Y', 조내용: '제1조 목적'}]},
      별표: {
        별표단위: [
          annex('0024', '별표', ''),
          annex('0025', '별표', '법제처가 준 글'),
          annex('0001', '서식', ''),
        ],
      },
    } as unknown as Parameters<typeof toOrdinanceProvisions>[0])
    expect(
      split.provisions.map(({path, isFileVerified}) => [path, isFileVerified]),
    ).toEqual([
      ['제1조', null],
      ['별표 24', true],
      ['별표 25', false],
      ['별지 제1호서식', null],
    ])
  })

  it('장·절과 한 글로 이어 온 부칙을 나눈다. 장·절이 아닌 제목 줄은 뺀다', () => {
    const heading = (조내용: string) => ({
      조문번호: '000000',
      조문여부: 'N',
      조내용,
    })
    const split = toOrdinanceProvisions({
      조문: {
        조: [
          heading('제４장 도시관리계획'),
          heading('제1절 수립절차'),
          heading('[제목개정 2020.7.3.]'),
        ],
      },
      부칙: {
        부칙내용:
          '부칙 <2004.7.27> 시행한다.\n부      칙 (조례 제695호)\n제1조',
      },
    })
    expect(paths(split)).toEqual(['제4장', '제4장제1절', '부칙 1', '부칙 2'])
    expect(at(split, '부칙 2').title).toBe('부      칙 (조례 제695호)')
  })
})
