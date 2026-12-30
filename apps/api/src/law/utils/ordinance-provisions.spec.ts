import type {OrdinanceBody} from '@/law-open-api/utils/ordinance-document'
import {describe, expect, it} from 'vitest'
import {findMergedAnnexes, toOrdinanceProvisions} from './ordinance-provisions'
import {DELETED_HASH} from './provision-draft'

const article = {
  조문번호: '003400',
  조문여부: 'Y',
  조제목: '대지 안의 공지',
  조내용: '제34조(대지 안의 공지) ① 다음과 같다.\n1. 하나\n가. 가목\n② 둘째',
}

const annexOf = (별표제목: string, rest: object = {}) => ({
  별표번호: '0001',
  별표구분: '서식',
  별표제목,
  별표첨부파일구분: 'hwp',
  별표첨부파일명: 'http://www.law.go.kr/flDownload.do?flSeq=1',
  ...rest,
})

const provisionsOf = (조: unknown, 별표단위: unknown[] = [], 부칙내용 = '') =>
  toOrdinanceProvisions({
    조문: {조},
    별표: {별표단위},
    부칙: {부칙내용},
  } as OrdinanceBody)

describe('자치법규 본문을 자리와 글로 바꾸기', () => {
  it('줄글로 온 조를 항·호·목으로 나누고 전체 글은 그대로 둔다', () => {
    const [draft] = provisionsOf([
      {조문번호: '000000', 조문여부: 'N', 조내용: '제1장 총칙'},
      article,
    ])
    expect(draft).toMatchObject({
      path: '제34조',
      title: '대지 안의 공지',
      body: article.조내용,
      items: [
        {path: '제1항'},
        {path: '제1항제1호', text: '1. 하나'},
        {path: '제1항제1호가목', text: '가. 가목'},
        {path: '제2항', text: '② 둘째'},
      ],
    })
  })

  it('조문 속 그림은 글과 항에서 같은 번호로 바꾼다', () => {
    const [draft] = provisionsOf({
      ...article,
      조내용:
        '제34조(대지 안의 공지) ① 산식\n<img src="/flDownload.do?flSeq=5&gubun=ELISIMG" alt="a"onError="x">',
    })
    expect(draft).toMatchObject({
      items: [{path: '제1항', text: '① 산식\n[그림 1]'}],
      attachments: [
        {kind: '그림', url: '/flDownload.do?flSeq=5&gubun=ELISIMG'},
      ],
      contentHash: null,
    })
  })

  it('삭제한 조는 DELETED로 표시한다', () => {
    const [draft] = provisionsOf({
      조문번호: '003500',
      조문여부: 'Y',
      조제목: '',
      조내용: '제35조 삭제 <2019.4.30>',
    })
    expect(draft!.contentHash).toBe(DELETED_HASH)
  })

  it('구분이 서식이어도 제목의 번호로 별표를 정하고, 별지와 서식은 버린다', () => {
    const drafts = provisionsOf(article, [
      annexOf('[별표 4] 대지 안의 공지기준', {별표번호: '0008'}),
      annexOf('【별표 1】~【별표 3】'),
      annexOf('[별지 제1호서식] 요청서'),
      annexOf('공사감리자 지정대장'),
      annexOf('대지안의 공지기준'),
    ])
    expect(drafts.slice(1).map(({path}) => path)).toEqual([
      '별표 4',
      '별표 1~3',
      '별표 (대지안의 공지기준)',
    ])
  })

  it('제목의 번호가 다른 별표는 나누고, 김천시 주차장 조례의 "별표 1-7"은 묶은 파일로 본다', () => {
    const toUnits = (...titles: string[]) =>
      titles.map((별표제목, index) => ({
        별표번호: `000${index + 1}`,
        별표가지번호: '00',
        별표구분: '서식',
        별표제목,
        별표첨부파일구분: 'hwp',
        별표첨부파일명: `http://www.law.go.kr/flDownload.do?flSeq=${index + 1}`,
      }))
    const pathsOf = (...titles: string[]) =>
      provisionsOf([], toUnits(...titles)).map(({path}) => path)
    expect(pathsOf('별표_1_수수료', '별표_3_대지안의 공지')).toEqual([
      '별표 1',
      '별표 3',
    ])
    expect(pathsOf('[별표 1] 요금표', '[별표1-2] 통일동산 요금표')).toEqual([
      '별표 1',
      '별표 1-2',
    ])
    const KIMCHEON_PARKING = {
      자치법규ID: '2041739',
      자치법규일련번호: '1985395',
      자치법규명: '김천시 주차장 설치 및 관리 조례',
      지자체기관명: '경상북도 김천시',
      제개정정보: '일부개정',
      공포번호: '1',
      공포일자: '20241114',
      시행일자: '20241114',
    }
    const kimcheonPathsOf = (...titles: string[]) =>
      toOrdinanceProvisions({
        자치법규기본정보: KIMCHEON_PARKING,
        별표: {별표단위: toUnits(...titles)},
      }).map(({path}) => path)
    expect(kimcheonPathsOf('[별표 1-7]')).toEqual(['별표 1'])
    expect(kimcheonPathsOf('[별표 1-7]', '[별표 8] 새 별표')).toEqual([
      '별표 1',
      '별표 8',
    ])

    const titles = ['[별표 17] 옛 것', '[별표 17] 새 것', '[별표 18] 다른 것']
    const merged = findMergedAnnexes({별표: {별표단위: toUnits(...titles)}})
    expect(merged).toEqual([{path: '별표 17', titles: titles.slice(0, 2)}])
  })

  it('조문이 가리키는 별표가 하나도 없으면 이름이 별지뿐인 파일을 별표 묶음으로 남긴다', () => {
    const citing = {
      ...article,
      조내용: '제34조(대지 안의 공지) 띄어야 하는 거리는 별표 3과 같다.',
    }
    const pathsOf = (조: unknown, annexes: unknown[]) =>
      provisionsOf(조, annexes)
        .slice(1)
        .map(({path}) => path)
    expect(pathsOf(citing, [annexOf('별지별표')])).toEqual(['별표 (별지별표)'])
    expect(pathsOf(article, [annexOf('별지별표')])).toEqual([])
    expect(pathsOf(citing, [annexOf('별지 제1호서식')])).toEqual([])
    expect(
      pathsOf(citing, [annexOf('별지'), annexOf('[별표 3] 공지 기준')]),
    ).toEqual(['별표 3'])
  })

  it('별지로 잘못 적은 별표 제목은 별표로 읽고 서식은 그대로 버린다', () => {
    const drafts = provisionsOf(article, [
      annexOf('[별지 19]생산관리지역 안에서 건축할 수 있는 건축물'),
      annexOf('[별지 2] 감면 신청서'),
    ])
    expect(drafts.slice(1).map(({path}) => path)).toEqual(['별표 19'])
  })

  it('삭제한 별표는 DELETED로 표시하고 파일을 받지 않는다', () => {
    const [, draft] = provisionsOf(article, [
      annexOf('[별표 23] 삭제 <2016.6.30.>'),
    ])
    expect(draft).toMatchObject({
      path: '별표 23',
      attachments: [],
      contentHash: DELETED_HASH,
    })
  })

  it('한 글로 온 부칙은 개정마다 items로 나눈다', () => {
    const drafts = provisionsOf(
      article,
      [],
      '부칙 <제1호,2008.3.21>\n하나\n부칙 <제2호,2026.8.11>\n둘',
    )
    expect(drafts.at(-1)).toMatchObject({
      path: '부칙',
      items: [
        {path: '부칙 <제1호,2008.3.21>'},
        {path: '부칙 <제2호,2026.8.11>'},
      ],
    })
  })
})
