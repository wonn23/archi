import type {ProvisionLinkType} from '@/law/entities/provision-link.entity'
import {groupBy} from 'lodash'

// 바뀐 조문에서 저장된 연결을 따라 영향받는 자리를 찾는다. NestJS에 의존하지 않는 순수 함수다

/** 의존하는 쪽(from)의 글이 기준이 되는 쪽(to)의 자리를 가리키는 연결 */
export interface PlaceLink {
  fromTextId: string
  fromProvisionId: string
  toProvisionId: string
  type: ProvisionLinkType
}

export interface LinkGraph {
  byTo: Record<string, PlaceLink[]>
  byFrom: Record<string, PlaceLink[]>
}

export interface Reached {
  /** 바뀐 자리와, 그 자리를 위임받거나 인용하는 자리 */
  dependents: Set<string>
  /** 바뀐 글이 예외로 가리키는 자리와, 위임한 윗자리를 거쳐 닿은 자리. 원인 법이 미치는 지역의 규칙만 고른다 */
  regional: Set<string>
}

export const toLinkGraph = (links: readonly PlaceLink[]): LinkGraph => ({
  byTo: groupBy(links, 'toProvisionId'),
  byFrom: groupBy(links, 'fromProvisionId'),
})

/**
 * 자리를 가리키는 쪽으로 거슬러 올라간다. 위임은 끝까지, 인용과 예외는 한 단계만 따라가고 별표는 양쪽으로 따라간다.
 * 한 단계만 갈 수 있게 닿은 자리도 나중에 위임으로 닿으면 다시 따라가야 하므로, 더 갈 수 있는지까지 함께 방문을 적는다.
 */
const climb = (graph: LinkGraph, start: string): Set<string> => {
  const {byTo, byFrom} = graph
  const visited = new Set<string>()
  const places = new Set<string>()
  const queue = [{place: start, canGo: true}]
  for (let step = queue.pop(); step; step = queue.pop()) {
    const {place, canGo} = step
    const key = `${place}|${canGo}`
    if (visited.has(key)) continue
    visited.add(key)
    places.add(place)
    for (const {type, fromProvisionId} of byTo[place] ?? []) {
      const isAnnex = type === '별표'
      if (!isAnnex && !canGo) continue
      const canGoOn = isAnnex ? canGo : type === '위임'
      queue.push({place: fromProvisionId, canGo: canGoOn})
    }
    for (const {type, toProvisionId} of byFrom[place] ?? []) {
      if (type === '별표') queue.push({place: toProvisionId, canGo})
    }
  }
  return places
}

/** 바뀐 자리가 위임받은 윗자리. 위임이 이어지면 끝까지 간다. */
const parentsOf = (graph: LinkGraph, start: string): Set<string> => {
  const parents = new Set<string>()
  const queue = [start]
  for (let place = queue.pop(); place; place = queue.pop()) {
    for (const {type, toProvisionId} of graph.byFrom[place] ?? []) {
      if (type !== '위임' || parents.has(toProvisionId)) continue
      parents.add(toProvisionId)
      queue.push(toProvisionId)
    }
  }
  parents.delete(start)
  return parents
}

/** 글이 예외로 가리키는 자리. 원인 자리는 앞뒤 글을 모두 보고, 윗자리는 살아 있는 글을 모두 본다 */
const exceptionsOf = (
  graph: LinkGraph,
  place: string,
  textIds?: readonly string[],
): string[] =>
  (graph.byFrom[place] ?? [])
    .filter(
      ({type, fromTextId}) =>
        type === '예외' && (!textIds || textIds.includes(fromTextId)),
    )
    .map(({toProvisionId}) => toProvisionId)

/** 자리 하나가 바뀌었을 때 닿는 모든 자리. textIds는 그 자리의 앞뒤 글이다. */
export const findReached = (
  graph: LinkGraph,
  provisionId: string,
  textIds: readonly string[],
): Reached => {
  const dependents = climb(graph, provisionId)
  const regional = new Set(exceptionsOf(graph, provisionId, textIds))
  for (const parent of parentsOf(graph, provisionId)) {
    for (const place of climb(graph, parent)) regional.add(place)
    for (const place of exceptionsOf(graph, parent)) regional.add(place)
  }
  return {dependents, regional}
}
