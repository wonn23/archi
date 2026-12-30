import type {LawProvision} from '@/law/law-query.service'
import {describe, expect, it} from 'vitest'
import type {ParsedAnnex} from './parsed-annex'
import {chunkAnnex, chunkArticle, MAX_CHUNK_LENGTH} from './provision-chunks'

const toArticle = (head: string, items: [string, string][]): LawProvision => ({
  textId: '7',
  path: '제2조',
  title: '기반시설',
  body: [head, ...items.map(([, text]) => text)].join('\n'),
  items: items.map(([path, text]) => ({path, text})),
  files: [],
})

const toAnnex = (text: string | null): ParsedAnnex => ({
  textId: '8',
  path: '별표 1',
  title: '[별표 1] 설치기준',
  text,
  source: 'HWP',
  issues: ['확인 필요'],
})

const contentsOf = (chunks: {content: string}[]) =>
  chunks.map(({content}) => content)

describe('chunkArticle', () => {
  it('짧은 조는 법 이름과 제목을 붙여 한 조각으로 둔다', () => {
    const article = toArticle('제2조(기반시설)', [
      ['제1항', '① 도로를 말한다.'],
    ])
    expect(chunkArticle('건축법', article)).toEqual([
      {
        textId: '7',
        path: '제2조',
        seq: 0,
        content: '건축법 제2조 기반시설\n제2조(기반시설)\n① 도로를 말한다.',
        issues: [],
      },
    ])
  })

  it('긴 조는 호 경계에서 나누고 이어진 조각에 항의 앞 문장을 되풀이한다', () => {
    const lead = '① 다음 각 호의 시설을 말한다.'
    const items = Array.from({length: 12}, (_, index): [string, string] => [
      `제1항제${index + 1}호`,
      `${index + 1}. ${'시설'.repeat(80)}`,
    ])
    const chunks = chunkArticle(
      '건축법',
      toArticle('제2조(기반시설)', [['제1항', lead], ...items]),
    )
    expect(chunks.length).toBeGreaterThan(1)
    expect(chunks.map(({seq}) => seq)).toEqual(chunks.map((_, index) => index))
    for (const {content} of chunks) {
      expect(content.length).toBeLessThanOrEqual(MAX_CHUNK_LENGTH)
      expect(content).toContain(lead)
    }
    const joined = contentsOf(chunks).join('\n')
    for (const [, text] of items) expect(joined).toContain(text)
  })

  it('가지번호 호에는 앞 호가 아니라 항의 앞 문장을 되풀이한다', () => {
    const long = '시설'.repeat(450)
    const chunks = chunkArticle(
      '건축법',
      toArticle('제2조(기반시설)', [
        ['제1항', '① 앞 문장'],
        ['제1항제1호', `1. ${long}`],
        ['제1항제1호의2', `1의2. ${long}`],
      ]),
    )
    const last = chunks.at(-1)?.content ?? ''
    expect(last).toContain('① 앞 문장\n1의2.')
  })

  it('마지막 항 뒤에 남은 글도 담는다', () => {
    const article = toArticle('제2조(기반시설)', [['제1항', '① 도로']])
    const body = `${article.body}\n제2조 삭제`
    const [chunk] = chunkArticle('건축법', {...article, body})
    expect(chunk?.content).toContain('① 도로\n제2조 삭제')
  })
})

describe('chunkAnnex', () => {
  it('표를 행 경계에서 나누고 조각마다 머리글을 되풀이한다', () => {
    const rows = Array.from(
      {length: 60},
      (_, index) => `| 시설 ${index} | 100㎡당 ${index}대 이상을 설치한다 |`,
    )
    const chunks = chunkAnnex(
      '주차장법',
      toAnnex(['| 시설물 | 기준 |', '| --- | --- |', ...rows].join('\n')),
    )
    expect(chunks.length).toBeGreaterThan(1)
    for (const {content, issues} of chunks) {
      expect(content.length).toBeLessThanOrEqual(MAX_CHUNK_LENGTH)
      expect(content).toContain('주차장법 [별표 1] 설치기준\n| 시설물 | 기준 |')
      expect(issues).toEqual(['확인 필요'])
    }
    const joined = contentsOf(chunks).join('\n')
    for (const row of rows) expect(joined).toContain(row)
  })

  it('한 행이 조각보다 길면 행 이름과 머리글을 붙여 문장 경계에서 나눈다', () => {
    const sentence = '이 기준에 맞게 설치하여야 한다.'
    const chunks = chunkAnnex(
      '주차장법',
      toAnnex(
        `| 시설물 | 기준 |\n| --- | --- |\n| 위락시설 | ${Array(100).fill(sentence).join(' ')} |`,
      ),
    )
    expect(chunks.length).toBeGreaterThan(1)
    for (const {content} of chunks.slice(1)) {
      expect(content.length).toBeLessThanOrEqual(MAX_CHUNK_LENGTH)
      expect(content).toContain('위락시설 - 기준\n이 기준에')
      expect(content.endsWith('한다.')).toBe(true)
    }
  })

  it('읽지 못한 별표는 조각이 없다', () => {
    expect(chunkAnnex('주차장법', toAnnex(null))).toEqual([])
  })
})
