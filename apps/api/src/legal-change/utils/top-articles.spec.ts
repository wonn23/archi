import {expect, it} from 'vitest'
import {toTopArticles} from './top-articles'

it('통째로 추가·삭제된 조문은 맨 위 하나만, 수정된 조문은 모두 남긴다', () => {
  expect(
    toTopArticles([
      {path: '제75조의2', kind: '추가'},
      {path: '제75조의2제1호', kind: '추가'},
      {path: '제75조의2제1호가목', kind: '추가'},
      {path: '제7조', kind: '수정'},
      {path: '제7조제1항', kind: '추가'},
      {path: '제7조제1항제4호의2', kind: '추가'},
      {path: '별표 19', kind: '추가'},
    ]),
  ).toEqual([
    {article: '제75조의2', kind: '추가'},
    {article: '제7조', kind: '수정'},
    {article: '제7조제1항', kind: '추가'},
    {article: '별표 19', kind: '추가'},
  ])
})
