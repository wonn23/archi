import {
  LINK_SORTS,
  type LinkSort,
} from '@/legal/law-open-api/constants/link-sorts'
import {LinkedLawRequestDto} from '@/legal/law-open-api/dto/linked-law-request.dto'
import type {OrdinanceLinkParams} from '@/legal/law-open-api/utils/law-linkage'
import {ApiPropertyOptional, PickType} from '@nestjs/swagger'
import {IsIn, IsNotEmpty, IsOptional, IsString, Matches} from 'class-validator'

export class OrdinanceLinkRequestDto
  extends PickType(LinkedLawRequestDto, ['currentPage', 'pageSize', 'format'])
  implements OrdinanceLinkParams
{
  @ApiPropertyOptional({
    description:
      '법령ID(법제처 knd). 건축법 001823, 건축법 시행령 002118. 없으면 모든 법령을 조회한다',
    example: '001823',
  })
  @IsOptional()
  @Matches(/^\d+$/, {message: 'lawId는 숫자여야 합니다'})
  lawId?: string

  @ApiPropertyOptional({
    description:
      '법령의 조 번호 4자리(법제처 JO). 제58조는 0058. 없으면 모든 조를 조회한다',
    example: '0058',
  })
  @IsOptional()
  @Matches(/^\d{4}$/, {message: 'articleNumber는 4자리 숫자여야 합니다'})
  articleNumber?: string

  @ApiPropertyOptional({
    description:
      '법령의 조 가지번호 2자리(법제처 JOBR). 제80조의2라면 articleNumber는 0080, 이 값은 02',
  })
  @IsOptional()
  @Matches(/^\d{2}$/, {message: 'articleBranchNumber는 2자리 숫자여야 합니다'})
  articleBranchNumber?: string

  // 예시를 적지 않는다. Swagger에 미리 채워지면 lawId만 바꿨을 때 0건이 나온다
  @ApiPropertyOptional({
    description:
      '법령명 검색어(법제처 query). lawId와 함께 넣으면 둘 다 맞는 것만 나온다. 이름이 비슷한 법령(건축법 시행령 등)도 함께 나온다',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  keyword?: string

  @ApiPropertyOptional({
    description: `정렬(법제처 sort, 기본값 lasc)
    lasc: 법령 오름차순
    ldes: 법령 내림차순
    dasc: 자치법규 오름차순
    ddes: 자치법규 내림차순
    nasc: 자치법규 공포일자 오름차순
    ndes: 자치법규 공포일자 내림차순`,
    enum: LINK_SORTS,
    default: 'lasc',
  })
  @IsOptional()
  @IsIn(LINK_SORTS)
  sort: LinkSort = 'lasc'
}
