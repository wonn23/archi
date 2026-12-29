import type {OpenSpaceAreaCase, OpenSpaceReview} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'
import {ReviewItemDto} from '@/common/dto/review-item.dto'

export class OpenSpaceAreaCaseDto implements OpenSpaceAreaCase {
  @ApiProperty({
    description: '갈리는 용도나 조건의 이름. 경우가 하나뿐이면 null',
    type: String,
    nullable: true,
    example: null,
  })
  label: string | null

  @ApiProperty({
    description: '최소 면적(㎡). 계산하지 못했으면 null',
    type: String,
    nullable: true,
    example: '292.98',
  })
  minimumAreaSqm: string | null
}

export class OpenSpaceReviewDto
  extends ReviewItemDto
  implements OpenSpaceReview
{
  @ApiProperty({
    description:
      '설치 대상일 때의 최소 면적. 대상이 아니면 빈 배열이고, 직접판단·확인필요이면 대상으로 확인됐을 때의 면적이다',
    type: [OpenSpaceAreaCaseDto],
  })
  minimumAreas: OpenSpaceAreaCaseDto[]
}
