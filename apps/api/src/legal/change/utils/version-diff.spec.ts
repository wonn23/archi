import {toContentHash} from '@/legal/document/utils/content-hash'
import {describe, expect, it} from 'vitest'
import {
  adjacentVersions,
  diffVersions,
  type DiffableProvision,
} from './version-diff'

const rows = (prefix: string, items: [string, string][]): DiffableProvision[] =>
  items.map(([path, text], sortOrder) => ({
    id: `${prefix}${sortOrder}`,
    path,
    contentHash: toContentHash(text),
    isDeleted: text.includes('삭제'),
    sortOrder,
  }))

describe('diffVersions', () => {
  it('추가·수정·삭제된 조문을 새 버전의 원문 순서로 준다', () => {
    const previous = rows('p', [
      ['제1조', '제1조(목적)'],
      ['제2조', '제2조(정의)'],
      ['제3조', '제3조(범위)'],
      ['제4조', '제4조(그 밖)'],
    ])
    const next = rows('n', [
      ['제1조', '제1조(목적) <개정 2027.1.1.>'],
      ['제1조의2', '제1조의2(신설)'],
      ['제2조', '제2조(용어의 정의)'],
      ['제3조', '제3조 삭제 <2027.1.1.>'],
    ])
    expect(diffVersions(previous, next)).toEqual([
      {
        path: '제1조의2',
        kind: '추가',
        previousProvisionId: null,
        provisionId: 'n1',
      },
      {
        path: '제2조',
        kind: '수정',
        previousProvisionId: 'p1',
        provisionId: 'n2',
      },
      {
        path: '제3조',
        kind: '삭제',
        previousProvisionId: 'p2',
        provisionId: 'n3',
      },
      {
        path: '제4조',
        kind: '삭제',
        previousProvisionId: 'p3',
        provisionId: null,
      },
    ])
  })

  it('글이 비어 해시가 같은 별표도 삭제하거나 되살린 것을 알린다', () => {
    const annex = (id: string, isDeleted: boolean): DiffableProvision => ({
      id,
      path: '별표 7',
      contentHash: toContentHash(''),
      isDeleted,
      sortOrder: 0,
    })
    const change = {
      path: '별표 7',
      previousProvisionId: 'p',
      provisionId: 'n',
    }
    expect(diffVersions([annex('p', false)], [annex('n', true)])).toEqual([
      {...change, kind: '삭제'},
    ])
    expect(diffVersions([annex('p', true)], [annex('n', false)])).toEqual([
      {...change, kind: '수정'},
    ])
    expect(diffVersions([annex('p', true)], [annex('n', true)])).toEqual([])
  })

  it('개정 표시만 달라졌으면 바뀐 조문이 없다', () => {
    expect(
      diffVersions(
        rows('p', [['제1조', '제1조(목적)']]),
        rows('n', [['제1조', '제1조(목적) (개정 2027.1.1)']]),
      ),
    ).toEqual([])
  })
})

describe('adjacentVersions', () => {
  const version = (
    id: string,
    documentKey: string,
    effectiveDate: string,
    promulgationDate = effectiveDate,
  ) => ({id, documentKey, effectiveDate, promulgationDate})

  it('일련번호가 아니라 시행일 순서로, 같은 법령끼리만 짝을 짓는다', () => {
    const versions = [
      version('288857', '시행령', '2026-09-18'),
      version('289497', '시행령', '2026-09-08'),
      version('1', '조례', '2026-09-10'),
    ]
    expect(
      adjacentVersions(versions).map(({previous, next}) => [
        previous.id,
        next.id,
      ]),
    ).toEqual([['289497', '288857']])
  })

  it('시행일이 같으면 먼저 공포된 버전이 앞이다', () => {
    const versions = [
      version('b', '조례', '2027-01-01', '2026-12-20'),
      version('a', '조례', '2027-01-01', '2026-12-10'),
    ]
    expect(adjacentVersions(versions)[0]!.next.id).toBe('b')
  })
})
