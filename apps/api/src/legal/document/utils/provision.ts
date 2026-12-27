import type {LegalAnnexFile} from '@archi/types'

export type ProvisionKind =
  | '장'
  | '절'
  | '조'
  | '항'
  | '호'
  | '목'
  | '별표'
  | '서식'
  | '부칙'
  | '표구성'
  | '표행'
  | '주석'

/** 버전끼리 비교하는 종류. 부칙은 개정마다 붙고, 장·절 제목과 서식은 규칙의 근거가 아니라 뺀다 */
export const COMPARED_KINDS: ProvisionKind[] = ['조', '항', '호', '목', '별표']

/** 별표 원본 파일과 글을 대조하는 종류. 서식은 규칙의 근거가 아니라 뺀다 */
export const FILE_VERIFIED_KINDS: ProvisionKind[] = [
  '별표',
  '표구성',
  '표행',
  '주석',
]

/** 본문에서 나눈 행 하나. legal_provision에 저장한다. */
export interface Provision {
  kind: ProvisionKind
  /** 버전 안의 위치(예: 제84조제1항제4호, 별표 24). 규칙의 sourceArticle과 같은 표기다 */
  path: string
  /** 상위 행의 path. 장·조·별표·서식·부칙은 null */
  parentPath: string | null
  title: string | null
  /** 그 행 자신의 글. 아래 행의 글은 넣지 않는다 */
  text: string
  contentHash: string
  isDeleted: boolean
  /** 별표·서식의 파일. 그 밖에는 null */
  files: LegalAnnexFile[] | null
  /** 글을 별표 원본 파일과 대조했는지. 대조 대상이 아닌 종류는 null */
  isFileVerified: boolean | null
}

export interface ProvisionSplit {
  /** 원문 순서. 상위 행이 늘 아래 행보다 앞에 온다 */
  provisions: Provision[]
  /** 경로가 겹쳐 한 행으로 둔 조·별표의 path */
  unsplitPaths: string[]
}
