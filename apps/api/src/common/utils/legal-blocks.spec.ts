import {describe, expect, it} from 'vitest'
import {
  splitImages,
  stripArticleHeader,
  toArticleNumber,
  toBlocks,
  toLawFileUrl,
  toMarkedBlocks,
  toSupplement,
} from './legal-blocks'

const text = (value: string, depth = 0) => ({
  depth,
  text: value,
  imageUrl: null,
})

describe('toLawFileUrl', () => {
  it('상대 주소와 http 주소를 법제처 https 주소로 바꾼다', () => {
    expect(toLawFileUrl('http://law.go.kr/flDownload.do?flSeq=1')).toBe(
      'https://www.law.go.kr/flDownload.do?flSeq=1',
    )
    expect(toLawFileUrl('/LSW/flDownload.do?flSeq=1')).toBe(
      'https://www.law.go.kr/LSW/flDownload.do?flSeq=1',
    )
    expect(toLawFileUrl('http://www.law.go.kr/flDownload.do?flSeq=1')).toBe(
      'https://www.law.go.kr/flDownload.do?flSeq=1',
    )
  })

  it('비어 있거나 법제처 주소가 아니면 null이다', () => {
    expect(toLawFileUrl(' ')).toBeNull()
    expect(toLawFileUrl(undefined)).toBeNull()
    expect(toLawFileUrl('https://example.com/a.hwp')).toBeNull()
  })
})

describe('splitImages', () => {
  it('번호만 있는 그림을 법제처 파일 주소로 바꿔 글과 나눈다', () => {
    expect(splitImages('앞\n<img id="16828214"></img>\n뒤', 1)).toEqual([
      text('앞', 1),
      {
        depth: 1,
        text: null,
        imageUrl: 'https://www.law.go.kr/LSW/flDownload.do?flSeq=16828214',
      },
      text('뒤', 1),
    ])
  })

  it('그림 태그 안에 글자 그림 표가 함께 오면 표를 쓴다', () => {
    expect(
      splitImages(
        '<img src="http://www.law.go.kr/flDownload.do?flSeq=1" alt="a" >\n┌─┐\n└─┘\n</img>',
      ),
    ).toEqual([text('┌─┐\n└─┘')])
  })
})

describe('toBlocks', () => {
  it('중첩 배열로 온 줄을 잇고 글자 그림 표만 따로 나눈다', () => {
    expect(toBlocks([['다음과 같다.', '┌─┐', '└─┘', '비고']], 2)).toEqual([
      text('다음과 같다.', 2),
      text('┌─┐\n└─┘', 2),
      text('비고', 2),
    ])
  })

  it('내용이 없으면 빈 목록이다', () => {
    expect(toBlocks(undefined)).toEqual([])
  })
})

describe('toMarkedBlocks', () => {
  it('줄 앞의 항·호·목·세목 번호로 들여쓰기 단계를 정한다', () => {
    expect(
      toMarkedBlocks('① 항이다.\n1. 호\n가. 목\n1) 세목\n② 다음 항'),
    ).toEqual([
      text('① 항이다.'),
      text('1. 호', 1),
      text('가. 목', 2),
      text('1) 세목', 3),
      text('② 다음 항'),
    ])
  })

  it('번호가 없는 줄은 앞 덩어리에 잇고 소수와 날짜는 번호로 보지 않는다', () => {
    expect(toMarkedBlocks('1. 너비\n1.5미터 이상')).toEqual([
      text('1. 너비\n1.5미터 이상', 1),
    ])
  })
})

describe('조 번호와 제목', () => {
  it('가지번호가 있을 때만 의를 붙인다', () => {
    expect(toArticleNumber('0061', '00')).toBe('제61조')
    expect(toArticleNumber('2', '2')).toBe('제2조의2')
  })

  it('본문 앞의 조 번호와 제목을 뗀다', () => {
    expect(stripArticleHeader('제1조(목적) 이 영은', '제1조', '목적')).toBe(
      '이 영은',
    )
    expect(stripArticleHeader('제2조의2 삭제 <1996.6.4>', '제2조의2', '')).toBe(
      '삭제 <1996.6.4>',
    )
  })
})

describe('toSupplement', () => {
  it('앞머리를 제목으로 떼고 나머지를 내용으로 둔다', () => {
    expect(
      toSupplement('1', [
        ['부칙 <제3165호,1979.4.17>', '①(시행일) 이 법은 시행한다.'],
      ]),
    ).toEqual({
      key: '1',
      title: '부칙 <제3165호,1979.4.17>',
      blocks: [text('①(시행일) 이 법은 시행한다.')],
    })
  })
})
