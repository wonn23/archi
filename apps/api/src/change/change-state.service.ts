import type {LegalCheck} from '@archi/types'
import {LawFileStoreService} from '@/law/law-file-store.service'
import {Injectable} from '@nestjs/common'

/** 아직 슬랙으로 알리지 못한 새 버전 */
export interface WaitingNotice {
  versionId: string
  /** 공포됐을 때 이미 알렸고, 시행일이 돼 다시 알리는 것인지 */
  isReminder: boolean
}

export interface ChangeState {
  lastCheck: LegalCheck | null
  lastFinishedAt: string | null
  slackFailure: string | null
  /** 이 번호(law_version.id)까지는 새 버전인지 이미 가렸다 */
  lastVersionId: string
  /** 이 날까지 시행된 버전은 시행일 알림을 이미 가렸다. YYYY-MM-DD */
  remindedThrough: string
  waiting: WaitingNotice[]
  /**
   * 처음 확인할 때 이미 저장돼 있던 마지막 버전(law_version.id). 이것까지의 개정은 하나씩 알리지 않고 한 번 요약한다.
   * 요약을 보냈으면 null
   */
  baselineVersionId: string | null
}

const STATE_PATH = '개정확인/상태.json'

/**
 * 마지막 확인 결과와 알림을 보냈는지를 파일 하나에 남긴다. 바뀐 조문과 확인할 규칙은 DB에 있으므로 이 파일이 없어져도
 * 개정을 놓치지 않는다. 그때는 처음 켰을 때처럼 이미 저장된 버전을 알린 것으로 본다.
 */
@Injectable()
export class ChangeStateService {
  constructor(private readonly fileStore: LawFileStoreService) {}

  /** 확인한 적이 없으면 null */
  async read(): Promise<ChangeState | null> {
    const text = await this.fileStore.readTextFile(STATE_PATH)
    return text === null ? null : (JSON.parse(text) as ChangeState)
  }

  async write(state: ChangeState): Promise<void> {
    await this.fileStore.replaceText(STATE_PATH, JSON.stringify(state, null, 2))
  }
}
