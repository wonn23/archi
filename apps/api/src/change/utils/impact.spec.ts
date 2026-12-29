import type {ProvisionLinkType} from '@/law/entities/provision-link.entity'
import {describe, expect, it} from 'vitest'
import {findReached, toLinkGraph} from './impact'

/** [의존하는 자리, 기준 자리, 종류]. 자리마다 글은 하나다 */
const graph = (links: [string, string, ProvisionLinkType][]) =>
  toLinkGraph(
    links.map(([from, to, type]) => ({
      fromTextId: `글-${from}`,
      fromProvisionId: from,
      toProvisionId: to,
      type,
    })),
  )

const reach = (links: [string, string, ProvisionLinkType][], place: string) => {
  const {dependents, regional} = findReached(graph(links), place, [
    `글-${place}`,
  ])
  return {dependents: [...dependents].sort(), regional: [...regional].sort()}
}

describe('findReached', () => {
  it('위임은 법에서 시행령을 거쳐 조례까지 끝까지 따라간다', () => {
    const links: [string, string, ProvisionLinkType][] = [
      ['영80조의2', '법58조', '위임'],
      ['조례34조', '영80조의2', '위임'],
      ['다른 조', '법59조', '위임'],
    ]
    expect(reach(links, '법58조').dependents).toEqual([
      '법58조',
      '영80조의2',
      '조례34조',
    ])
  })

  it('예외와 인용은 한 단계만 따라가지만 위임으로도 닿으면 계속 간다', () => {
    const links: [string, string, ProvisionLinkType][] = [
      ['나', '가', '예외'],
      ['다', '나', '위임'],
    ]
    expect(reach(links, '가').dependents).toEqual(['가', '나'])
    expect(reach([...links, ['나', '가', '위임']], '가').dependents).toEqual([
      '가',
      '나',
      '다',
    ])
  })

  it('별표는 본문 조와 양쪽으로 따라가고 서로 가리켜도 끝난다', () => {
    const links: [string, string, ProvisionLinkType][] = [
      ['제3조', '별표 1', '별표'],
      ['제4조', '제3조', '위임'],
      ['제3조', '제4조', '위임'],
    ]
    expect(reach(links, '별표 1').dependents).toEqual([
      '별표 1',
      '제3조',
      '제4조',
    ])
    expect(reach(links, '제3조').dependents).toContain('별표 1')
  })

  it('위임한 윗자리를 거쳐 그 조가 적용을 빼는 조까지 닿는다', () => {
    const links: [string, string, ProvisionLinkType][] = [
      ['영81조', '법59조', '위임'],
      ['법59조', '법58조', '예외'],
      ['법59조', '법61조', '예외'],
    ]
    const {dependents, regional} = reach(links, '영81조')
    expect(dependents).toEqual(['영81조'])
    expect(regional).toEqual(['법58조', '법59조', '법61조', '영81조'])
  })
})
