import type {LawVersion} from '@/law/entities/law-version.entity'
import {DELETED_HASH, WHOLE_LAW_PATH} from '@/law/utils/provision-draft'
import {describe, expect, it} from 'vitest'
import {type PlaceLink, toLinkGraph} from './impact'
import {type BasisRow, toChecks} from './to-checks'
import type {PlaceChange} from './version-diff'

const version = (overrides: object = {}) =>
  ({
    law: {kind: '자치법규', regionCode: '47150'},
    promulgatedDate: '2026-12-01',
    effectiveDate: '2027-01-01',
    revisionType: '일부개정',
    ...overrides,
  }) as unknown as LawVersion

const change = (path: string, kind: PlaceChange['kind']): PlaceChange => {
  const text = (id: string, isDeleted = false) => ({
    id: `${id}-${path}`,
    provisionId: path,
    path,
    textId: `${id}글-${path}`,
    contentHash: isDeleted ? DELETED_HASH : id,
  })
  return {
    path,
    provisionId: path,
    kind,
    previous: kind === '추가' ? null : text('옛'),
    next: text('새', kind === '삭제'),
  }
}

const basis = (
  id: string,
  provisionId: string,
  overrides: Partial<BasisRow['ruleSet']> = {},
  textId = `옛글-${provisionId}`,
): BasisRow => ({
  ruleSet: {
    id,
    regionCode: '47150',
    status: '초안',
    createdAt: new Date('2026-12-28T00:00:00Z'),
    ...overrides,
  },
  textId,
  provisionId,
})

const run = (params: {
  changes: PlaceChange[]
  rows?: BasisRow[]
  links?: PlaceLink[]
  previous?: object
  next?: object
  replacedFrom?: Map<string, string>
}) => {
  const {changes, rows = [], links = [], previous, next, replacedFrom} = params
  return toChecks({
    diff: {
      previous: version({promulgatedDate: '2026-01-01', ...previous}),
      next: version(next),
      changes,
    },
    graph: toLinkGraph(links),
    basis: rows,
    replacedFrom: replacedFrom ?? new Map(),
  }).map(({causeId, targetRuleSetId, targetProvisionId, reason}) => [
    causeId,
    targetRuleSetId ?? targetProvisionId,
    reason,
  ])
}

describe('toChecks', () => {
  it('근거 조문이 신설·변경·삭제되면 그 규칙 묶음에, 규칙이 없으면 조문에 적는다', () => {
    const changes = [
      change('제1조', '추가'),
      change('제34조', '수정'),
      change('별표 4', '삭제'),
    ]
    const rows = [basis('7', '제34조'), basis('7', '별표 4')]
    expect(run({changes, rows})).toEqual([
      ['새-제34조', '7', '변경'],
      ['새-별표 4', '7', '삭제'],
      ['새-제1조', '제1조', '신설'],
    ])
  })

  it('새 글을 이미 대조한 묶음은 다시 확인하지 않는다', () => {
    const changes = [change('제34조', '수정')]
    const rows = [
      basis('7', '제34조'),
      basis('7', '제34조', {}, '새글-제34조'),
      basis('8', '제34조'),
    ]
    expect(run({changes, rows})).toEqual([['새-제34조', '8', '변경']])
  })

  it('법이 바뀌면 위임받은 조례의 묶음을 찾되, 묶음을 만들 때 이미 시행 중이던 개정은 뺀다', () => {
    const links: PlaceLink[] = [
      {
        fromTextId: '1',
        fromProvisionId: '조례34조',
        toProvisionId: '법58조',
        type: '위임',
      },
    ]
    const params = {
      changes: [change('법58조', '수정' as const)],
      rows: [basis('7', '조례34조')],
      links,
    }
    const law = {kind: '법령', regionCode: ''}
    expect(run({...params, next: {law}})).toEqual([['새-법58조', '7', '변경']])
    expect(run({...params, next: {law, effectiveDate: '2026-12-28'}})).toEqual(
      [],
    )
  })

  it('윗자리를 거쳐 닿은 다른 지역의 묶음과 폐기한 묶음은 뺀다', () => {
    const delegated = (fromProvisionId: string): PlaceLink => ({
      fromTextId: fromProvisionId,
      fromProvisionId,
      toProvisionId: '법58조',
      type: '위임',
    })
    const rows = [
      basis('7', '김천34조'),
      basis('8', '서울30조', {regionCode: '11'}),
      basis('9', '김천34조', {status: '폐기'}),
    ]
    const links = [delegated('김천34조'), delegated('서울30조')]
    expect(run({changes: [change('김천34조', '수정')], rows, links})).toEqual([
      ['새-김천34조', '7', '변경'],
    ])
  })

  it('폐지는 근거 묶음마다 적고, 규칙이 없으면 법에 한 건만 적는다', () => {
    const changes = ['제1조', '제34조', WHOLE_LAW_PATH].map((path) =>
      change(path, '삭제'),
    )
    const next = {revisionType: '폐지'}
    expect(run({changes, next})).toEqual([['새-전체', WHOLE_LAW_PATH, '삭제']])
    expect(run({changes, next, rows: [basis('7', '제34조')]})).toEqual([
      ['새-제34조', '7', '삭제'],
      ['새-전체', WHOLE_LAW_PATH, '삭제'],
    ])
  })

  it('먼저 공포된 조례가 나중에 시행되면 병합확인으로, 법령이면 변경으로 적는다', () => {
    const params = {
      changes: [change('제34조', '수정' as const)],
      previous: {promulgatedDate: '2026-12-20'},
    }
    expect(run(params)).toEqual([['새-제34조', '제34조', '병합확인']])
    const law = {kind: '법령', regionCode: ''}
    expect(run({...params, next: {law}})).toEqual([
      ['새-제34조', '제34조', '변경'],
    ])
  })

  it('이미 새 묶음으로 바꾼 묶음에는 그 뒤의 개정을 적지 않는다', () => {
    const params = {
      changes: [change('제34조', '수정' as const)],
      rows: [basis('7', '제34조')],
    }
    const replaced = (date: string) => new Map([['7', date]])
    expect(run({...params, replacedFrom: replaced('2026-06-01')})).toEqual([])
    expect(run({...params, replacedFrom: replaced('2027-01-01')})).toHaveLength(
      1,
    )
  })
})
