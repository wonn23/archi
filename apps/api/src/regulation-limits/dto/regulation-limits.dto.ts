import type {
  ProvisionChange,
  ProvisionRevision,
  ProvisionRevisionResult,
  MixedZoning,
  MixedZoningBasis,
  MixedZoningLimit,
  MixedZoningMethod,
  MixedZoningPart,
  RegulationAuthorityLevel,
  RegulationLimitBasis,
  RegulationLimitMetric,
  RegulationLimitProviso,
  RegulationLimitProvisoKind,
  RegulationLimits,
  RegulationLimitStatus,
  RegulationMetricLimit,
  RegulationRuleVerificationStatus,
  RegulationZoneLimit,
  SiteAreaSource,
  ZoningSliver,
} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

const STATUSES: RegulationLimitStatus[] = [
  'CONFIRMED',
  'NEEDS_REVIEW',
  'MANUAL_REVIEW',
  'UNDETERMINABLE',
]
const STATUS_DESCRIPTION =
  'CONFIRMED 확정, NEEDS_REVIEW 검토필요, MANUAL_REVIEW 수동검토, UNDETERMINABLE 판단불가'

const REVISION_RESULTS: ProvisionRevisionResult[] = [
  '변경없음',
  '변경됨',
  '삭제됨',
  '연결안됨',
  '폐지됨',
]

/** 바뀐 조문 하나의 옛 글과 새 글. */
export class ProvisionChangeDto implements ProvisionChange {
  @ApiProperty({description: '조·항·호·목', example: '제59조제4호'})
  article: string

  @ApiProperty({
    description: '규칙이 확인한 버전의 글. 그 버전에 없던 목이면 null',
    example: '4. 제2종일반주거지역 : 60퍼센트 이하',
    nullable: true,
    type: String,
  })
  previousText: string | null

  @ApiProperty({
    description: '기준일에 시행 중인 버전의 글. 그 버전에 없으면 null',
    example: '4. 제2종일반주거지역 : 50퍼센트 이하',
    nullable: true,
    type: String,
  })
  currentText: string | null
}

/** 근거 조문의 개정 정보. */
export class ProvisionRevisionDto implements ProvisionRevision {
  @ApiProperty({
    description:
      '근거 조문이 기준일에 시행 중인 버전에서도 그대로인지. 연결안됨은 규칙이 조문과 연결되지 않아 판단하지 못한 것이고, 폐지됨은 기준일에 그 법령·조례가 폐지된 것이다',
    enum: REVISION_RESULTS,
    example: '변경없음',
  })
  result: ProvisionRevisionResult

  @ApiProperty({
    description:
      '기준일에 시행 중인 버전의 시행일. 폐지됨이면 폐지 시행일, 연결안됨이면 null',
    example: '2026-02-26',
    nullable: true,
    type: String,
  })
  effectiveFrom: string | null

  @ApiProperty({
    description: '그 버전의 원문 주소. 연결안됨이면 null',
    example: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2112719',
    nullable: true,
    type: String,
  })
  sourceUrl: string | null

  @ApiProperty({
    description:
      '바뀐 조문의 옛 글과 새 글. 근거 조문이 그대로여도 상위 항·조나 하위 목이 바뀌면 그것이 들어간다',
    type: [ProvisionChangeDto],
  })
  changes: ProvisionChangeDto[]
}

/** 안내로만 보여 주는 단서 하나. */
export class RegulationLimitProvisoDto implements RegulationLimitProviso {
  @ApiProperty({
    description:
      '단서 종류(한도변경: 한도를 다른 수치로 정함, 적용제외: 이 한도를 적용하지 않음)',
    enum: ['한도변경', '적용제외'],
    example: '한도변경',
  })
  kind: RegulationLimitProvisoKind

  @ApiProperty({description: '조건', example: '시장정비사업구역'})
  condition: string

  @ApiProperty({
    description:
      '조건에 해당할 때의 상한(%). 단서에 수치가 없으면 null. 계산에는 쓰지 않는다',
    example: '70',
    nullable: true,
    type: String,
  })
  maxPercent: string | null

  @ApiProperty({
    description: '단서 원문',
    example:
      '「전통시장 및 상점가 육성을 위한 특별법」제52조에 따른 시장정비사업구역에서는 70퍼센트 이하',
  })
  sourceText: string
}

/** 한도의 근거 규칙 하나. */
export class RegulationLimitBasisDto implements RegulationLimitBasis {
  @ApiProperty({description: '규칙 ID', example: '7'})
  ruleId: string

  @ApiProperty({
    description: '법령 단계(시행령, 조례)',
    enum: ['시행령', '조례'],
    example: '조례',
  })
  authorityLevel: RegulationAuthorityLevel

  @ApiProperty({
    description: '관할 지자체 또는 전국',
    example: '경상북도 김천시',
  })
  jurisdiction: string

  @ApiProperty({description: '법령·조례명', example: '김천시 도시계획 조례'})
  sourceTitle: string

  @ApiProperty({description: '조·항·호', example: '제59조제4호'})
  sourceArticle: string

  @ApiProperty({
    description: '원문 주소',
    example: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2112719',
  })
  sourceUrl: string

  @ApiProperty({
    description: '원문 발췌',
    example: '4. 제2종일반주거지역 : 60퍼센트 이하',
  })
  sourceText: string

  @ApiProperty({description: '시행일', example: '2026-02-26'})
  effectiveFrom: string

  @ApiProperty({description: '상한(%)', example: '60'})
  maxPercent: string

  @ApiProperty({
    description: '위임 범위 하한(%). 영 제85조의 "이상"',
    example: null,
    nullable: true,
    type: String,
  })
  minPercent: string | null

  @ApiProperty({
    description:
      '해당 여부를 사람이 확인할 단서. 한도와 상태에는 반영하지 않는다. 없으면 빈 배열',
    type: [RegulationLimitProvisoDto],
  })
  provisos: RegulationLimitProvisoDto[]

  @ApiProperty({
    description: '검증 상태(원문대조: 원문과 대조함, 승인: 실무자 승인)',
    enum: ['초안', '원문대조', '승인', '폐기'],
    example: '원문대조',
  })
  verificationStatus: RegulationRuleVerificationStatus

  @ApiProperty({
    description: '근거 조문의 개정 정보',
    type: ProvisionRevisionDto,
  })
  revision: ProvisionRevisionDto
}

/** 용도지역 하나의 한도. */
export class RegulationZoneLimitDto implements RegulationZoneLimit {
  @ApiProperty({description: '용도지역명', example: '제2종일반주거지역'})
  zoningDistrictName: string

  @ApiProperty({
    description: STATUS_DESCRIPTION,
    enum: STATUSES,
    example: 'CONFIRMED',
  })
  status: RegulationLimitStatus

  @ApiProperty({
    description: '한도(%). 산출하지 못하면 null',
    example: '60',
    nullable: true,
    type: String,
  })
  limitPercent: string | null

  @ApiProperty({description: '확정값이 아니라 참고값인지', example: false})
  isReferenceOnly: boolean

  @ApiProperty({description: '근거 규칙', type: [RegulationLimitBasisDto]})
  basis: RegulationLimitBasisDto[]

  @ApiProperty({description: '확정하지 못한 사유', type: [String], example: []})
  reasons: string[]
}

/** 건폐율 또는 용적률 하나의 결과. */
export class RegulationMetricLimitDto implements RegulationMetricLimit {
  @ApiProperty({
    description: '항목(건폐율, 용적률)',
    enum: ['건폐율', '용적률'],
    example: '건폐율',
  })
  metric: RegulationLimitMetric

  @ApiProperty({
    description: STATUS_DESCRIPTION,
    enum: STATUSES,
    example: 'CONFIRMED',
  })
  status: RegulationLimitStatus

  @ApiProperty({
    description: '대지 전체 한도(%). 용도지역이 하나이고 확정일 때만 있다',
    example: '60',
    nullable: true,
    type: String,
  })
  limitPercent: string | null

  @ApiProperty({
    description: '대지면적 × 한도(㎡). 반올림하지 않는다',
    example: '600',
    nullable: true,
    type: String,
  })
  maxAreaSqm: string | null

  @ApiProperty({description: '용도지역별 한도', type: [RegulationZoneLimitDto]})
  zones: RegulationZoneLimitDto[]
}

const MIXED_ZONING_METHODS: MixedZoningMethod[] = [
  '가중평균',
  '각각적용',
  '확인필요',
]

/** 복수용도지역 판정의 근거 조문. */
export class MixedZoningBasisDto implements MixedZoningBasis {
  @ApiProperty({
    description: '법령명',
    example: '국토의 계획 및 이용에 관한 법률',
  })
  sourceTitle: string

  @ApiProperty({description: '조·항', example: '제84조제1항'})
  sourceArticle: string

  @ApiProperty({
    description: '법제처 조문 링크',
    example:
      'https://www.law.go.kr/법령/국토의%20계획%20및%20이용에%20관한%20법률/제84조',
  })
  sourceUrl: string

  @ApiProperty({
    description: '조문 원문',
    example: '① 하나의 대지가 둘 이상의 용도지역ㆍ용도지구 또는 용도구역…',
  })
  sourceText: string
}

/** 용도지역 부분 하나 또는 대지 전체의 한도. */
export class MixedZoningLimitDto implements MixedZoningLimit {
  @ApiProperty({
    description: '항목(건폐율, 용적률)',
    enum: ['건폐율', '용적률'],
    example: '건폐율',
  })
  metric: RegulationLimitMetric

  @ApiProperty({
    description: '한도(%). 산출하지 못하면 null',
    example: '70',
    nullable: true,
    type: String,
  })
  limitPercent: string | null

  @ApiProperty({
    description: '면적 × 한도(㎡). 반올림하지 않는다',
    example: '3367.91',
    nullable: true,
    type: String,
  })
  maxAreaSqm: string | null

  @ApiProperty({
    description: '참고값(조례 규칙 없음, 단서 조건 등)이 섞였는지',
    example: false,
  })
  isReferenceOnly: boolean
}

/** 대지 안에서 용도지역 하나가 차지하는 부분. */
export class MixedZoningPartDto implements MixedZoningPart {
  @ApiProperty({description: '용도지역명', example: '준주거지역'})
  zoningDistrictName: string

  @ApiProperty({
    description:
      '필지 도형과 용도지역 도형의 교차 면적(㎡, 브이월드 도형 기준)',
    example: '4821.15',
  })
  geometryAreaSqm: string

  @ApiProperty({
    description: '교차 면적 ÷ 필지 도형 면적 × 100',
    example: '82.11',
  })
  ratioPercent: string

  @ApiProperty({
    description: '비율 × 대지면적(㎡, 0.01㎡ 반올림). 대지면적을 모르면 null',
    example: '4811.3',
    nullable: true,
    type: String,
  })
  areaSqm: string | null

  @ApiProperty({description: '건폐율·용적률 한도', type: [MixedZoningLimitDto]})
  limits: MixedZoningLimitDto[]
}

/** 가장 작은 부분. */
export class MixedZoningSmallestPartDto {
  @ApiProperty({description: '용도지역명', example: '제2종일반주거지역'})
  zoningDistrictName: string

  @ApiProperty({
    description:
      '면적(㎡). 대지면적으로 환산한 면적, 대지면적을 모르면 도형 면적',
    example: '1048.3',
  })
  areaSqm: string
}

/** 둘 이상의 용도지역에 걸친 대지의 적용 방식과 부분별 면적. */
export class MixedZoningDto implements MixedZoning {
  @ApiProperty({
    description: `${STATUS_DESCRIPTION}. 면적이 브이월드 추정값이라 항상 NEEDS_REVIEW`,
    enum: STATUSES,
    example: 'NEEDS_REVIEW',
  })
  status: RegulationLimitStatus

  @ApiProperty({
    description:
      '적용 방식. 가중평균(법 제84조제1항·제3항 괄호), 각각적용, 확인필요(영 제94조 단서의 띠 모양 상업지역인지 확인, 또는 용도지역이 비거나 겹친 면적이 1% 초과)',
    enum: MIXED_ZONING_METHODS,
    example: '각각적용',
  })
  method: MixedZoningMethod

  @ApiProperty({
    description: '적용 방식을 정한 이유',
    example:
      '가장 작은 부분(제2종일반주거지역 1048.3㎡)이 330㎡를 넘으므로 각 용도지역의 건폐율·용적률을 각각 적용합니다(법 제84조제1항, 영 제94조).',
  })
  methodReason: string

  @ApiProperty({description: '검토 사유', type: [String]})
  reasons: string[]

  @ApiProperty({description: '근거 조문(원문)', type: [MixedZoningBasisDto]})
  basis: MixedZoningBasisDto[]

  @ApiProperty({
    description: '가장 작은 부분',
    type: MixedZoningSmallestPartDto,
  })
  smallestPart: MixedZoningSmallestPartDto

  @ApiProperty({
    description: '용도지역별 부분(넓은 순)',
    type: [MixedZoningPartDto],
  })
  parts: MixedZoningPartDto[]

  @ApiProperty({
    description:
      '대지 전체 한도(가중평균). 각각적용이면 null, 확인필요면 띠 모양 상업지역일 때의 값(비거나 겹친 면적이 1%를 넘으면 값 없음)',
    type: [MixedZoningLimitDto],
    nullable: true,
  })
  weightedAverage: MixedZoningLimitDto[] | null

  @ApiProperty({description: '필지 도형 면적(㎡)', example: '5871.54'})
  parcelGeometryAreaSqm: string

  @ApiProperty({
    description: '어느 용도지역 도형에도 속하지 않는 필지 비율(%)',
    example: '0',
  })
  unassignedPercent: string

  @ApiProperty({
    description: '용도지역 도형끼리 겹쳐 두 번 센 면적의 필지 비율(%)',
    example: '0',
  })
  overlapPercent: string

  @ApiProperty({
    description:
      '부분 면적과 상한을 계산한 대지면적(㎡). 입력한 면적, 없으면 토지대장 면적. 둘 다 없으면 null',
    example: '5859.6',
    nullable: true,
    type: String,
  })
  siteAreaSqm: string | null

  @ApiProperty({
    description: '토지대장 면적(㎡). 없으면 null',
    example: '5859.6',
    nullable: true,
    type: String,
  })
  registerAreaSqm: string | null

  @ApiProperty({
    description: '(필지 도형 면적 - 토지대장 면적) ÷ 토지대장 면적 × 100',
    example: '0.2',
    nullable: true,
    type: String,
  })
  areaDiffPercent: string | null
}

/** 경계 오차로 보고 판정에서 뺀 조각. */
export class ZoningSliverDto implements ZoningSliver {
  @ApiProperty({description: '용도지역명', example: '제1종일반주거지역'})
  zoningDistrictName: string

  @ApiProperty({
    description: '필지 도형과 용도지역 도형의 교차 면적(㎡)',
    example: '0.02',
  })
  geometryAreaSqm: string
}

/** 법정 한도 조회 응답. */
export class RegulationLimitsDto implements RegulationLimits {
  @ApiProperty({description: '필지고유번호', example: '4715010500102980003'})
  pnu: string

  @ApiProperty({
    description: '법정동명. 적용할 조례를 정한다. 못 가져오면 null',
    example: '경상북도 김천시 평화동',
    nullable: true,
    type: String,
  })
  address: string | null

  @ApiProperty({description: '법규 기준일', example: '2026-12-17'})
  referenceDate: string

  @ApiProperty({
    description: STATUS_DESCRIPTION,
    enum: STATUSES,
    example: 'NEEDS_REVIEW',
  })
  status: RegulationLimitStatus

  @ApiProperty({
    description:
      '계산에 쓴 대지면적(㎡). 입력한 면적, 없으면 토지대장 면적. 둘 다 없으면 null',
    example: '5859.6',
    nullable: true,
    type: String,
  })
  siteAreaSqm: string | null

  @ApiProperty({
    description: '대지면적의 출처. 대지면적을 모르면 null',
    enum: ['입력', '토지대장'],
    example: '토지대장',
    nullable: true,
    type: String,
  })
  siteAreaSource: SiteAreaSource | null

  @ApiProperty({description: '건폐율·용적률', type: [RegulationMetricLimitDto]})
  metrics: RegulationMetricLimitDto[]

  @ApiProperty({description: '대지 전체의 검토필요 사유', type: [String]})
  siteReasons: string[]

  @ApiProperty({
    description:
      '용도지역이 둘 이상일 때의 적용 방식과 부분별 면적(법 제84조, 영 제94조). 하나이거나 도형을 가져오지 못하면 null',
    type: MixedZoningDto,
    nullable: true,
  })
  mixedZoning: MixedZoningDto | null

  @ApiProperty({
    description:
      '제외한 조각. 1㎡ 미만이면서 필지의 1% 미만이라 도형 경계 오차로 보고 용도지역 판정에서 뺀 부분',
    type: [ZoningSliverDto],
  })
  slivers: ZoningSliverDto[]

  @ApiProperty({
    description: '산출 엔진 버전',
    example: 'regulation-limits/1.4.0',
  })
  engineVersion: string
}
