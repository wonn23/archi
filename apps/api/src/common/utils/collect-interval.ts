import {setTimeout} from 'node:timers/promises'

/** 법령·조례 하나를 수집하고 다음으로 넘어가기 전에 쉬는 시간 */
const COLLECT_INTERVAL_MS = 300

/** 법제처를 쉬지 않고 연달아 호출하지 않도록 잠깐 쉰다. */
export const waitCollectInterval = (): Promise<void> =>
  setTimeout(COLLECT_INTERVAL_MS)
