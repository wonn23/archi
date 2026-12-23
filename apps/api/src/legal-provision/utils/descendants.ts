/** 어떤 행의 하위 행(항, 호, 목)을 원문 순서로 모은다. 상위 행의 id로 묶은 표에는 원문 순서대로 들어 있어야 한다. */
export const descendantsOf = <T extends {id: string}>(
  id: string,
  childrenByParentId: ReadonlyMap<string, readonly T[]>,
): T[] =>
  (childrenByParentId.get(id) ?? []).flatMap((child) => [
    child,
    ...descendantsOf(child.id, childrenByParentId),
  ])
