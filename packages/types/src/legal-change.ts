/** 법령·조례 개정에서 조문 하나가 바뀐 종류. */
export type LegalChangeKind = '추가' | '수정' | '삭제'

/** 확인하지 못한 법령·조례. */
export interface LegalCheckFailure {
  target: string // 법령·조례 이름
  reason: string // 오류 종류
}
