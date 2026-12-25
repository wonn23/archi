import type {
  ReviewObligation,
  SetbackBoundary,
  SetbackBoundaryDistance,
  SetbackDistanceCase,
  SetbackReview,
} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'
import {ReviewItemDto} from '@/common/dto/review-item.dto'

export class SetbackDistanceCaseDto implements SetbackDistanceCase {
  @ApiProperty({
    description: '갈리는 조건의 이름. 경우가 하나뿐이면 null',
    type: String,
    nullable: true,
    example: '설치하지 않음',
  })
  label: string | null

  @ApiProperty({
    description:
      '띄어야 할 거리(m). 처마선과 외벽선의 거리를 따로 정했으면 큰 값이다. 조례가 정하지 않은 경우는 0, 다른 법령을 따르게 했으면 null',
    type: String,
    nullable: true,
    example: '1.5',
  })
  meters: string | null

  @ApiProperty({
    description: '거리 문구. 거리가 없으면 null',
    type: String,
    nullable: true,
    example: '1.5m 이상',
  })
  text: string | null
}

export class SetbackBoundaryDistanceDto implements SetbackBoundaryDistance {
  @ApiProperty({
    description: '거리를 재기 시작하는 선',
    enum: ['건축선', '인접대지경계선'],
    example: '건축선',
  })
  boundary: SetbackBoundary

  @ApiProperty({
    description: '이 선에서 띄어야 하는지',
    enum: ['해당', '해당없음', '직접판단', '확인필요'],
    example: '해당',
  })
  applicability: ReviewObligation

  @ApiProperty({
    description:
      '경우별 거리. 직접판단이면 여럿이고, 거리를 전혀 모르면 비어 있다',
    type: [SetbackDistanceCaseDto],
  })
  cases: SetbackDistanceCaseDto[]
}

export class SetbackReviewDto extends ReviewItemDto implements SetbackReview {
  @ApiProperty({
    description: '건물 배치에 쓸 경계선별 거리(건축선, 인접 대지경계선 순서)',
    type: [SetbackBoundaryDistanceDto],
  })
  distances: SetbackBoundaryDistanceDto[]
}
