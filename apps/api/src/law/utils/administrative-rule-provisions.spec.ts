import type {AdministrativeRuleBody} from '@/law-open-api/utils/administrative-rule'
import {describe, expect, it} from 'vitest'
import {toAdministrativeRuleProvisions} from './administrative-rule-provisions'
import {DELETED_HASH} from './provision-draft'

const provisionsOf = (조문내용: string[], rest: object = {}, form = 'Y') =>
  toAdministrativeRuleProvisions({
    기본정보: {조문형식여부: form, 행정규칙명: '조경기준'},
    조문내용,
    부칙: [],
    별표: [],
    첨부파일: [],
    ...rest,
  } as unknown as AdministrativeRuleBody)

describe('행정규칙 본문을 자리와 글로 바꾸기', () => {
  it('장 제목은 버리고 조마다 나누며, 붙어 온 항은 ①부터 차례로 나눈다', () => {
    const drafts = provisionsOf([
      '제1장 총칙',
      '제3조의2(배치) ① 하나로 한다.1. 첫째② 둘로 한다.',
    ])
    expect(drafts).toMatchObject([
      {
        path: '제3조의2',
        title: '배치',
        items: [
          {path: '제1항', text: '① 하나로 한다.1. 첫째'},
          {path: '제2항', text: '② 둘로 한다.'},
        ],
      },
    ])
  })

  it('조가 아닌 줄은 버리지 않고 앞 조에 이어 붙인다', () => {
    const drafts = provisionsOf([
      '제1조(목적) 목적',
      '제5조에 따라 정한다',
      '비고: 단위는 미터',
    ])
    expect(drafts).toMatchObject([
      {body: '제1조(목적) 목적\n제5조에 따라 정한다\n비고: 단위는 미터'},
    ])
  })

  it('조로 나뉘지 않은 규칙은 본문 한 자리에 둔다', () => {
    const drafts = provisionsOf(['제1장 일반사항1.1 목적'], {}, 'N')
    expect(drafts).toMatchObject([
      {path: '본문', title: '조경기준', body: '제1장 일반사항1.1 목적'},
    ])
  })

  it('삭제한 조를 알아보고, 별표는 넣고 별지는 버린다', () => {
    const drafts = provisionsOf(['제2조(적용범위) < 삭 제 >'], {
      별표: [
        {
          별표구분: '별표',
          별표번호: '0001',
          별표제목: '열관류율표',
          별표내용: '표',
        },
        {별표구분: '별지', 별표번호: '0001', 별표제목: '검토서'},
      ],
    })
    expect(drafts).toMatchObject([
      {path: '제2조', contentHash: DELETED_HASH},
      {path: '별표 1', title: '열관류율표'},
    ])
  })

  it('별첨·별도·부표·부록·붙임도 별표처럼 넣고 서식은 버린다', () => {
    const kinds = ['별첨', '별도', '부표', '부록', '붙임', '서식', '별지']
    const drafts = provisionsOf([], {
      별표: kinds.map((별표구분) => ({
        별표구분,
        별표번호: '0001',
        별표제목: '세부 기준',
        별표내용: '글',
      })),
    })
    expect(drafts.map(({path}) => path)).toEqual([
      '별첨 1',
      '별도 1',
      '부표 1',
      '부록 1',
      '붙임 1',
    ])
  })

  it('글 없이 전문을 파일로만 올린 규칙은 전문 파일만 본문 자리에 둔다', () => {
    const files = [
      '토지의_적성평가에_관한_지침_개정전문(1).hwpx',
      '개정이유서.hwp',
      '전문가 명단.pdf',
      '개정전문.zip',
    ].map((name, index) => ({name, url: `/${index}`}))
    expect(provisionsOf([], {첨부파일: files})).toEqual([
      {
        path: '본문',
        title: '조경기준',
        body: '',
        items: [],
        attachments: [{kind: '별표', url: '/0'}],
        contentHash: null,
      },
    ])
    const others = files.slice(1)
    expect(() => provisionsOf([], {첨부파일: others})).toThrow()
  })

  it('글이 있는 규칙에는 첨부한 전문 파일을 넣지 않는다', () => {
    const drafts = provisionsOf(['제1조(목적) 목적'], {
      첨부파일: [{name: '개정전문.hwpx', url: '/1'}],
    })
    expect(drafts.map(({path}) => path)).toEqual(['제1조'])
  })
})
