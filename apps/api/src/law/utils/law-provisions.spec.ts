import type {LawBody} from '@/law-open-api/utils/law-document'
import {describe, expect, it} from 'vitest'
import {toLawProvisions} from './law-provisions'
import {DELETED_HASH, toProvisionContent} from './provision-draft'

const article = {
  조문번호: '61',
  조문여부: '조문',
  조문제목: '높이 제한',
  조문내용: '제61조(높이 제한)',
  항: {
    항번호: '①',
    항내용: '① 다음과 같다. <개정 2026.8.11>',
    호: [
      {
        호번호: '8의2.',
        호내용: '8의2. 둘째',
        목: {목번호: '가.', 목내용: '가. 가목'},
      },
    ],
  },
}

const bodyOf = (조문단위: unknown, rest: object = {}) =>
  ({조문: {조문단위}, ...rest}) as LawBody

describe('법령 본문을 자리와 글로 바꾸기', () => {
  it('항·호·목을 조 안의 위치와 함께 나누고 전체 글을 잇는다', () => {
    const [draft] = toLawProvisions(bodyOf(article))
    expect(draft).toMatchObject({
      path: '제61조',
      title: '높이 제한',
      body: '제61조(높이 제한)\n① 다음과 같다. <개정 2026.8.11>\n8의2. 둘째\n가. 가목',
      items: [
        {path: '제1항', text: '① 다음과 같다. <개정 2026.8.11>'},
        {path: '제1항제8호의2', text: '8의2. 둘째'},
        {path: '제1항제8호의2가목', text: '가. 가목'},
      ],
    })
  })

  it('항 없이 호만 있는 조는 호부터 위치를 적는다', () => {
    const [draft] = toLawProvisions(
      bodyOf({...article, 항: {호: {호번호: '1.', 호내용: '1. 하나'}}}),
    )
    expect(draft!.items).toEqual([{path: '제1호', text: '1. 하나'}])
  })

  it('개정 표시만 다른 글은 해시가 같다', () => {
    const changed = {...article, 항: {항번호: '①', 항내용: '① 글'}}
    const marked = {
      ...article,
      항: {항번호: '①', 항내용: '① 글 <개정 2030.1.1>'},
    }
    const hashes = [changed, marked, article].map(
      (item) => toLawProvisions(bodyOf(item))[0]!.contentHash,
    )
    expect(hashes[0]).toBe(hashes[1])
    expect(hashes[0]).not.toBe(hashes[2])
  })

  it('장 제목은 버리고 삭제한 조는 DELETED로 표시한다', () => {
    const drafts = toLawProvisions(
      bodyOf([
        {조문번호: '1', 조문여부: '전문', 조문내용: '제1장 총칙'},
        {
          조문번호: '35',
          조문가지번호: '2',
          조문여부: '조문',
          조문제목: '',
          조문내용: '제35조의2 삭제 <2019.4.30>',
        },
      ]),
    )
    expect(drafts).toMatchObject([
      {path: '제35조의2', contentHash: DELETED_HASH},
    ])
  })

  it('부칙은 한 자리에 모으고 개정별 글을 items에 둔다', () => {
    const drafts = toLawProvisions(
      bodyOf(article, {
        부칙: {
          부칙단위: [
            {부칙키: '1', 부칙내용: [['부칙 <제1호,2008.3.21>', '하나']]},
            {부칙키: '2', 부칙내용: [['부칙 <제2호,2026.8.11>', '둘']]},
          ],
        },
      }),
    )
    expect(drafts[1]).toMatchObject({
      path: '부칙',
      items: [
        {path: '부칙 <제1호,2008.3.21>'},
        {path: '부칙 <제2호,2026.8.11>'},
      ],
    })
  })

  it('별표는 자리와 파일 주소를 적고, 별지 서식은 버린다', () => {
    const drafts = toLawProvisions(
      bodyOf(article, {
        별표: {
          별표단위: [
            {
              별표구분: '별표',
              별표번호: '0001',
              별표가지번호: '02',
              별표제목: '용도별 건축물의 종류',
              별표내용: [['[별표 1의2]', '1. 단독주택']],
              별표서식파일링크: '/LSW/flDownload.do?flSeq=1',
              별표서식PDF파일링크: '/LSW/flDownload.do?flSeq=2',
            },
            {별표구분: '서식', 별표번호: '0001', 별표가지번호: '00'},
          ],
        },
      }),
    )
    expect(drafts).toHaveLength(2)
    expect(drafts[1]).toMatchObject({
      path: '별표 1의2',
      title: '용도별 건축물의 종류',
      body: '[별표 1의2]\n1. 단독주택',
      attachments: [
        {kind: '별표', url: 'https://www.law.go.kr/LSW/flDownload.do?flSeq=2'},
        {kind: '별표', url: 'https://www.law.go.kr/LSW/flDownload.do?flSeq=1'},
      ],
    })
    expect(drafts[1]!.contentHash).not.toBeNull()
  })

  it('삭제한 별표는 DELETED로 표시하고 파일을 받지 않는다', () => {
    const [, draft] = toLawProvisions(
      bodyOf(article, {
        별표: {
          별표단위: {
            별표구분: '별표',
            별표번호: '0004',
            별표제목: '삭제 &lt;2000.6.27&gt;',
            별표내용: '[별표 4] 삭제 <2000.6.27>',
            별표서식파일링크: '/LSW/flDownload.do?flSeq=1',
          },
        },
      }),
    )
    expect(draft).toMatchObject({
      path: '별표 4',
      title: '삭제 <2000.6.27>',
      attachments: [],
      contentHash: DELETED_HASH,
    })
  })

  it('그림은 [그림 1]로 바꾸고, 주소가 달라도 그림이 같으면 해시가 같다', () => {
    const contentOf = (flSeq: string, sha256: string) => {
      const [draft] = toLawProvisions(
        bodyOf({
          ...article,
          항: {
            항번호: '①',
            항내용: `① 다음 표<img src="http://www.law.go.kr/flDownload.do?flSeq=${flSeq}" alt="a" >\n표`,
          },
        }),
      )
      expect(draft).toMatchObject({
        items: [{text: '① 다음 표[그림 1]\n표'}],
        attachments: [{kind: '그림'}],
        contentHash: null,
      })
      return toProvisionContent(draft!, [
        {format: 'BMP', url: flSeq, storagePath: '', sha256},
      ])
    }
    const {contentHash} = contentOf('1', 'a')
    expect(contentOf('2', 'a').contentHash).toBe(contentHash)
    expect(contentOf('1', 'b').contentHash).not.toBe(contentHash)
  })

  it('글이 빈 별표는 파일로 해시를 만들고, 파일도 없으면 실패시킨다', () => {
    const [, draft] = toLawProvisions(
      bodyOf(article, {
        별표: {
          별표단위: {
            별표구분: '별표',
            별표번호: '0003',
            별표제목: '도면',
            별표서식파일링크: '/LSW/flDownload.do?flSeq=1',
          },
        },
      }),
    )
    const hashOf = (sha256: string) =>
      toProvisionContent(draft!, [
        {format: 'HWP', url: '', storagePath: '', sha256},
      ]).contentHash
    expect(hashOf('a')).not.toBe(hashOf('b'))
    expect(() => toProvisionContent(draft!, [])).toThrow('별표 3')
  })

  it('같은 번호의 조가 두 번 있으면 실패시킨다', () => {
    expect(() => toLawProvisions(bodyOf([article, article]))).toThrow('두 번')
  })
})
