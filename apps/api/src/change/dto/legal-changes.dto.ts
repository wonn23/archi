import type {
  LegalChange,
  LegalChangeArticleText,
  LegalChangedArticle,
  LegalChangeDecisionResult,
  LegalChangeDetail,
  LegalChangeHandledRule,
  LegalChangeKind,
  LegalChangeRule,
  LegalChangeRuleType,
  LegalChanges,
  LegalCheck,
  LegalCheckFailure,
} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

const KINDS: LegalChangeKind[] = ['추가', '수정', '삭제']

const RULE_TYPES: LegalChangeRuleType[] = [
  '건폐율용적률',
  '높이제한',
  '건물용도',
  '대지안의공지',
  '공개공지',
  '부설주차장',
]

/** 확인하지 못한 법령·조례. */
export class LegalCheckFailureDto implements LegalCheckFailure {
  @ApiProperty({
    description: '법령·조례 이름',
    example: '김천시 도시계획 조례(경상북도 김천시)',
  })
  target: string

  @ApiProperty({
    description: '오류 종류',
    example: 'LawConnectionError(TimeoutError)',
  })
  reason: string
}

/** 개정 확인의 가장 최근 결과. */
export class LegalCheckDto implements LegalCheck {
  @ApiProperty({
    description: '시작 일시',
    example: '2026-12-23T19:00:00.000Z',
  })
  startedAt: string

  @ApiProperty({
    description: '끝까지 확인한 일시. 중간에 멈췄으면 null',
    example: '2026-12-23T19:01:05.000Z',
    nullable: true,
    type: String,
  })
  finishedAt: string | null

  @ApiProperty({description: '확인한 법령·조례 수', example: 162})
  checkedCount: number

  @ApiProperty({description: '새로 저장한 버전 수', example: 1})
  newVersionCount: number

  @ApiProperty({
    description: '확인하지 못한 법령·조례',
    type: [LegalCheckFailureDto],
  })
  failures: LegalCheckFailureDto[]
}

/** 바뀐 조문의 위치와 종류. */
export class LegalChangedArticleDto implements LegalChangedArticle {
  @ApiProperty({
    description: '조·별표',
    example: '제57조',
  })
  article: string

  @ApiProperty({description: '바뀐 종류', enum: KINDS, example: '수정'})
  kind: LegalChangeKind
}

/** 개정 때문에 다시 확인해야 하는 규칙 묶음. */
export class LegalChangeRuleDto implements LegalChangeRule {
  @ApiProperty({description: '규칙 묶음 id', example: '1234'})
  ruleSetId: string

  @ApiProperty({
    description: '규칙 종류',
    enum: RULE_TYPES,
    example: '대지안의공지',
  })
  type: LegalChangeRuleType

  @ApiProperty({description: '적용 지역', example: '경상북도 김천시'})
  jurisdiction: string

  @ApiProperty({
    description:
      '묶음에 든 규칙 수. 규칙의 값은 개정에 맞춰 자동으로 바뀌지 않는다',
    example: 12,
  })
  ruleCount: number

  @ApiProperty({
    description: '묶음을 만들 때 대조한 조문',
    example: ['김천시 건축 조례 제34조', '김천시 건축 조례 별표 4'],
  })
  sourceArticles: string[]

  @ApiProperty({
    description:
      '근거 조문이 바뀌었는지, 없어졌는지, 법령·조례가 폐지됐는지. 근거 조문은 그대로고 위임·인용으로 이어진 조문이 바뀌었으면 연계변경',
    enum: ['변경됨', '삭제됨', '폐지됨', '연계변경'],
    example: '변경됨',
  })
  result: '변경됨' | '삭제됨' | '폐지됨' | '연계변경'

  @ApiProperty({
    description: '이 묶음을 다시 확인하게 한 조문',
    example: ['별표 4'],
  })
  changedArticles: string[]
}

/** 이미 처리한 규칙 묶음. */
export class LegalChangeHandledRuleDto implements LegalChangeHandledRule {
  @ApiProperty({description: '규칙 묶음 id', example: '1234'})
  ruleSetId: string

  @ApiProperty({
    description: '규칙 종류',
    enum: RULE_TYPES,
    example: '대지안의공지',
  })
  type: LegalChangeRuleType

  @ApiProperty({description: '적용 지역', example: '경상북도 김천시'})
  jurisdiction: string

  @ApiProperty({
    description: '처리 결과',
    enum: ['영향없음', '교체함'],
    example: '영향없음',
  })
  status: LegalChangeDecisionResult

  @ApiProperty({description: '처리한 사람', example: '홍길동'})
  doneBy: string

  @ApiProperty({description: '처리 일시', example: '2026-12-29T02:10:00.000Z'})
  doneAt: string

  @ApiProperty({
    description: '메모',
    example: '문구만 바뀜',
    nullable: true,
    type: String,
  })
  note: string | null
}

/** 법령·조례의 새 버전 하나. */
export class LegalChangeDto implements LegalChange {
  @ApiProperty({description: '개정 기록 id', example: '10'})
  id: string

  @ApiProperty({description: '법령·조례명', example: '울진군 군계획조례'})
  documentName: string

  @ApiProperty({
    description: '이번에 이름이 바뀌었으면 옛 이름. 아니면 null',
    example: null,
    nullable: true,
    type: String,
  })
  previousName: string | null

  @ApiProperty({
    description: '조례를 정한 지자체. 법령이면 null',
    example: '경상북도 울진군',
    nullable: true,
    type: String,
  })
  localGovernmentName: string | null

  @ApiProperty({
    description: '바로 앞 버전의 시행일',
    example: '2023-05-01',
  })
  previousEffectiveFrom: string

  @ApiProperty({description: '새 버전의 공포일', example: '2026-12-01'})
  promulgatedDate: string

  @ApiProperty({description: '새 버전의 시행일', example: '2026-12-18'})
  effectiveFrom: string

  @ApiProperty({description: '아직 시행되지 않았는지', example: false})
  isUpcoming: boolean

  @ApiProperty({
    description:
      '새 버전이 폐지인지. 폐지면 effectiveFrom이 폐지 시행일이고 articles는 비어 있다',
    example: false,
  })
  isAbolished: boolean

  @ApiProperty({
    description: '새 버전의 원문 주소',
    example: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2198341',
  })
  sourceUrl: string

  @ApiProperty({description: '발견 일시', example: '2026-12-23T19:01:05.000Z'})
  detectedAt: string

  @ApiProperty({
    description: '바뀐 조와 별표. 부칙만 바뀌었으면 비어 있다',
    type: [LegalChangedArticleDto],
  })
  articles: LegalChangedArticleDto[]

  @ApiProperty({
    description: '다시 확인해야 하는 규칙 묶음. 이미 처리한 것은 빠진다',
    type: [LegalChangeRuleDto],
  })
  rules: LegalChangeRuleDto[]

  @ApiProperty({
    description: '사람이 이미 처리한 규칙 묶음',
    type: [LegalChangeHandledRuleDto],
  })
  handledRules: LegalChangeHandledRuleDto[]
}

export class LegalChangesDto implements LegalChanges {
  @ApiProperty({
    description: '가장 최근 확인 결과. 확인한 적이 없으면 null',
    type: LegalCheckDto,
    nullable: true,
  })
  lastCheck: LegalCheckDto | null

  @ApiProperty({
    description: '마지막으로 끝까지 확인한 일시. 없으면 null',
    example: '2026-12-23T19:01:05.000Z',
    nullable: true,
    type: String,
  })
  lastFinishedAt: string | null

  @ApiProperty({
    description:
      '마지막 슬랙 전송이 실패했으면 오류 종류. 성공했거나 보낸 적이 없으면 null',
    example: 'SlackResponseError(404, no_service)',
    nullable: true,
    type: String,
  })
  slackFailure: string | null

  @ApiProperty({
    description:
      '재확인이 필요한 규칙 묶음 수. 여러 개정에 걸린 묶음도 한 번만 센다',
    example: 6,
  })
  reviewRuleCount: number

  @ApiProperty({
    description:
      '개정 목록. 재확인할 규칙이 있는 개정이 먼저, 그 안에서는 시행일이 늦은 것이 먼저다',
    type: [LegalChangeDto],
  })
  changes: LegalChangeDto[]
}

/** 바뀐 조문 하나의 옛 글과 새 글. */
export class LegalChangeArticleTextDto
  extends LegalChangedArticleDto
  implements LegalChangeArticleText
{
  @ApiProperty({
    description: '앞 버전의 글. 추가된 조문이면 null',
    example: '15. 생산녹지지역 : 20퍼센트 이하',
    nullable: true,
    type: String,
  })
  previousText: string | null

  @ApiProperty({
    description: '새 버전의 글. 삭제된 조문이면 null',
    example: '15. 생산녹지지역 : 30퍼센트 이하',
    nullable: true,
    type: String,
  })
  currentText: string | null
}

export class LegalChangeDetailDto implements LegalChangeDetail {
  @ApiProperty({description: '개정 기록 id', example: '10'})
  id: string

  @ApiProperty({
    description: '바뀐 조문 전체. 새 버전의 원문 순서다',
    type: [LegalChangeArticleTextDto],
  })
  articles: LegalChangeArticleTextDto[]
}
