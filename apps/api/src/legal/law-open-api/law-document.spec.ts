import {describe, expect, it} from 'vitest'
import {LawResponseError} from '@/common/errors/law.error'
import {toLawDocument} from '@/legal/law-open-api/utils/law-document'

// 2026-12-23 법제처 eflaw 본문 조회 응답(주차장법 시행령)을 줄인 것
const RESPONSE = {
  법령: {
    기본정보: {
      법령명_한글: '주차장법 시행령',
      소관부처: {content: '국토교통부', 소관부처코드: '1613000'},
      제개정구분: '일부개정',
      공포번호: '36623',
      공포일자: '20260825',
      시행일자: '20260828',
    },
    조문: {
      조문단위: [
        {
          조문키: '0001000',
          조문번호: '1',
          조문여부: '전문',
          조문제목: '',
          조문내용: '                    제1장 총칙 <개정 2010.3.22>',
        },
        {
          조문키: '0001001',
          조문번호: '1',
          조문여부: '조문',
          조문제목: '목적',
          조문내용:
            '제1조(목적) 이 영은 「주차장법」에서 위임된 사항을 규정한다.',
        },
        {
          조문키: '0001021',
          조문번호: '1',
          조문가지번호: '2',
          조문여부: '조문',
          조문제목: '비율',
          조문내용: '제1조의2(비율)',
          조문시행일자: '20270101',
          조문참고자료: '[본조신설 2010.3.22]',
          항: [
            {
              항번호: '①',
              항내용: '① 비율은 95퍼센트로 한다.',
              호: [
                {
                  호번호: '1.',
                  호내용: '1. 단독주택',
                  목: {목번호: '가.', 목내용: [['가. 다중주택', '나머지']]},
                },
              ],
            },
          ],
        },
        {
          조문키: '0002001',
          조문번호: '2',
          조문여부: '조문',
          조문제목: '중요 사항의 변경',
          조문내용: '제2조(중요 사항의 변경) 다음 각 호와 같다.',
          항: {호: [{호번호: '1.', 호내용: '1. 10퍼센트 이상'}]},
        },
      ],
    },
    별표: {
      별표단위: {
        별표키: '000102E',
        별표번호: '0001',
        별표가지번호: '02',
        별표구분: '별표',
        별표시행일자: '20270101',
        별표제목: '지정요건(제12조의4제2항 관련)',
        별표내용: [['■ 주차장법 시행령 [별표 1의2]', '  1. 요건']],
        별표서식파일링크: '/LSW/flDownload.do?flSeq=1',
        별표서식PDF파일링크: '/LSW/flDownload.do?flSeq=2',
      },
    },
    부칙: {
      부칙단위: [
        {부칙키: 'a', 부칙내용: [['부칙 <제1호,1979.4.17>', '시행한다.']]},
        {부칙키: 'b', 부칙내용: [['부칙 <제36623호,2026.8.25>', '시행한다.']]},
      ],
    },
  },
}

describe('toLawDocument', () => {
  const document = toLawDocument(RESPONSE, '288729')

  it('기본정보와 법제처 원문 주소를 담는다', () => {
    expect(document).toMatchObject({
      title: '주차장법 시행령',
      organization: '국토교통부',
      promulgationDate: '2026-08-25',
      effectiveDate: '2026-08-28',
      sourceUrl:
        'https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=288729&efYd=20260828',
    })
  })

  it('장 제목과 조를 나누고 항·호·목을 들여쓴다', () => {
    const [chapter, purpose, ratio, change] = document.articles
    expect(chapter).toMatchObject({
      number: null,
      title: '제1장 총칙 <개정 2010.3.22>',
    })
    expect(purpose).toMatchObject({number: '제1조', title: '목적'})
    expect(purpose.blocks.map(({text}) => text)).toEqual([
      '이 영은 「주차장법」에서 위임된 사항을 규정한다.',
    ])
    expect(ratio.number).toBe('제1조의2')
    expect(ratio.blocks.map(({depth, text}) => [depth, text])).toEqual([
      [0, '① 비율은 95퍼센트로 한다.'],
      [1, '1. 단독주택'],
      [2, '가. 다중주택\n나머지'],
    ])
    expect(change.blocks.map(({depth}) => depth)).toEqual([0, 1])
  })

  it('별표가 한 건이라 객체로 와도 번호와 PDF·HWP 파일을 담는다', () => {
    expect(document.annexes).toHaveLength(1)
    const [annex] = document.annexes
    expect(annex.title).toBe('[별표 1의2] 지정요건(제12조의4제2항 관련)')
    expect(annex.files).toEqual([
      {format: 'PDF', url: 'https://www.law.go.kr/LSW/flDownload.do?flSeq=2'},
      {format: 'HWP', url: 'https://www.law.go.kr/LSW/flDownload.do?flSeq=1'},
    ])
  })

  it('조문·별표의 시행일자와 참고자료를 담고, 없으면 null이다', () => {
    const [, purpose, ratio] = document.articles
    expect(ratio).toMatchObject({
      effectiveDate: '2027-01-01',
      reference: '[본조신설 2010.3.22]',
    })
    expect(purpose).toMatchObject({effectiveDate: null, reference: null})
    expect(document.annexes[0].effectiveDate).toBe('2027-01-01')
  })

  it('부칙은 최근 것부터 담는다', () => {
    expect(document.supplements.map(({key}) => key)).toEqual(['b', 'a'])
  })

  it('기본정보가 없으면 응답 형식 오류다', () => {
    expect(() => toLawDocument({법령: {}}, '1')).toThrow(LawResponseError)
  })
})
