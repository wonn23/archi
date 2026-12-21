/** 같은 키의 조회 결과를 제한 시간 동안 다시 쓴다. 조회가 실패하면 저장하지 않아 다음 요청이 다시 조회한다. */
export const createTtlCache = <T>(ttlMs: number, now = () => Date.now()) => {
  const store = new Map<string, {expiresAt: number; value: Promise<T>}>()
  return (key: string, load: () => Promise<T>): Promise<T> => {
    const cached = store.get(key)
    if (cached && cached.expiresAt > now()) return cached.value
    const value = load().catch((error) => {
      store.delete(key)
      throw error
    })
    store.set(key, {expiresAt: now() + ttlMs, value})
    return value
  }
}
