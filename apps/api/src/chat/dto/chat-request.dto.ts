import type {ChatPlan, ChatRequest} from '@archi/types'
import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {Transform, Type} from 'class-transformer'
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator'

// 대지 검토 화면과 같은 정수 9자리까지 받는다
const MAX_AREA = 999_999_999.9999

export class ChatPlanDto implements ChatPlan {
  @ApiPropertyOptional({description: '건물 용도', example: '다세대주택'})
  @IsOptional()
  @IsString()
  @MaxLength(100)
  buildingUse?: string

  @ApiPropertyOptional({description: '지상 층수'})
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(200)
  groundFloors?: number

  @ApiPropertyOptional({
    description: '대지면적(㎡). 없으면 토지대장 면적을 쓴다',
  })
  @IsOptional()
  @IsNumber({maxDecimalPlaces: 4})
  @Min(0)
  @Max(MAX_AREA)
  siteArea?: number

  @ApiPropertyOptional({description: '건축면적(㎡)'})
  @IsOptional()
  @IsNumber({maxDecimalPlaces: 4})
  @Min(0)
  @Max(MAX_AREA)
  buildingArea?: number

  @ApiPropertyOptional({description: '연면적(㎡)'})
  @IsOptional()
  @IsNumber({maxDecimalPlaces: 4})
  @Min(0)
  @Max(MAX_AREA)
  grossFloorArea?: number

  @ApiPropertyOptional({description: '용적률 산정용 연면적(㎡)'})
  @IsOptional()
  @IsNumber({maxDecimalPlaces: 4})
  @Min(0)
  @Max(MAX_AREA)
  floorAreaForFar?: number

  @ApiPropertyOptional({description: '주차장 면적(㎡)'})
  @IsOptional()
  @IsNumber({maxDecimalPlaces: 4})
  @Min(0)
  @Max(MAX_AREA)
  parkingFloorArea?: number
}

export class ChatRequestDto implements ChatRequest {
  @ApiProperty({
    description: '법규에 대한 질문. 500자까지',
    example: '제2종일반주거지역의 용적률은 몇 퍼센트까지인가요?',
  })
  @Transform(({value}: {value: unknown}) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({message: '질문이 비어 있으면 안 됩니다'})
  @MaxLength(500, {message: '질문은 500자까지 쓸 수 있습니다'})
  question: string

  @ApiProperty({
    description: '필지고유번호(PNU, 19자리). 이 대지를 관할하는 조례를 찾는다',
    example: '4715010500102980003',
  })
  @Matches(/^\d{19}$/, {message: 'PNU는 19자리 숫자여야 합니다'})
  pnu: string

  @ApiPropertyOptional({
    description: '대지 검토에서 입력한 건축계획',
    type: ChatPlanDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ChatPlanDto)
  plan?: ChatPlanDto
}
