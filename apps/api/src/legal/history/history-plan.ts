import type {LegalReviewResponse, ReviewBranch} from '@archi/types'

const routeCodes = (key: string) => {
  switch (key) {
    case 'A':
    case 'B':
      return ['01']
    case '계획영향':
      return ['13']
    case 'BCR':
      return ['건폐율']
    case 'FAR':
      return ['용적률']
    default:
      return ['건폐율', '용적률']
  }
}

export const historyPlan = (
  result: LegalReviewResponse,
  step: number,
  token: string,
  expectedTopics: number,
) => {
  const {
    items,
    routes,
    supplement,
    pendingPaths,
    runId,
    asOf,
    automaticComparison,
    complete,
  } = result
  if (
    !expectedTopics ||
    items.length !== expectedTopics ||
    new Set(items.map(({code}) => code)).size !== expectedTopics ||
    !supplement?.links ||
    automaticComparison !== false ||
    complete !== false
  )
    throw new Error('검토 항목 또는 보류 상태 오류')
  const uniquePaths = [
    ...new Map(
      pendingPaths.map((p) => [
        JSON.stringify([p.key, p.reason, p.nextQuestion]),
        p,
      ]),
    ).values(),
  ]
  const finding = (
    code: string,
    reason: string,
    branch: ReviewBranch | null,
    position: number | null,
  ) => {
    const {
      key,
      zone,
      use,
      status,
      requests,
      evidence = [],
      relations,
    } = branch ?? {}
    const groups = new Map<
      string,
      {fragment: number; role: string; route: unknown[]}
    >()
    for (const source of evidence) {
      const {state, fragmentId, role, editionId, contentHash} = source
      if (state !== '위치확인') continue
      if (!fragmentId || !editionId || !contentHash)
        throw new Error('근거 위치 누락')
      const id = JSON.stringify([fragmentId, role])
      const group = groups.get(id) ?? {
        fragment: fragmentId,
        role,
        route: [] as unknown[],
      }
      group.route.push({source, edges: relations, effect: '보류', branch: key})
      groups.set(id, group)
    }
    const prefix = [key, zone ?? '지역미정', use ?? '용도미정', ''].join('/')
    return {
      code,
      context: [step, key ?? null, position, zone ?? null, use ?? null],
      status: status ?? '미확인',
      reasons: [reason, '미승인', requests ?? null],
      output: {
        holds: token,
        formula: null,
        comparison: null,
        intermediate: null,
        branch,
      },
      evidence: [...groups.values()],
      frontier: uniquePaths
        .filter((p) => p.key.startsWith(prefix))
        .map((p) => ({
          visit: [runId, code, zone ?? null, use ?? null, asOf, p],
          pending: p,
        })),
    }
  }
  const findings = items.flatMap(({code, reason, branches}) =>
    branches.length
      ? branches.map((b, i) => finding(code, reason, b, i + 1))
      : [finding(code, reason, null, null)],
  )
  routes.forEach((b, i) =>
    routeCodes(b.key).forEach((code) =>
      findings.push(finding(code, '추가 경로 검토', b, i + 1)),
    ),
  )
  const links = supplement.links.map(
    ({previous, current, relation, reason}) => {
      if (
        !previous.fragmentId ||
        !current.fragmentId ||
        previous.editionId === current.editionId ||
        !previous.contentHash ||
        !current.contentHash
      )
        throw new Error('판본 대조 근거 오류')
      return {
        previous: previous.fragmentId,
        current_id: current.fragmentId,
        relation,
        reason,
      }
    },
  )
  return {findings, links}
}
