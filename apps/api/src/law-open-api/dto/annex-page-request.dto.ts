import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator'

export class AnnexPageRequestDto {
  @ApiProperty({description: '자치법규명', example: '김천시 건축 조례'})
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string

  @ApiProperty({description: '별표 번호', example: '별표 4'})
  @Matches(/^별표 \d{1,3}([의-]\d{1,2})?$/, {
    message: "annex는 '별표 7', '별표 1의2', '별표 1-2' 형식이어야 합니다",
  })
  annex: string

  @ApiPropertyOptional({
    description:
      '자치법규일련번호(법제처 MST). 있으면 그 시행본의 별표를, 없으면 조례 본문 화면을 연다',
    example: '2098025',
  })
  @IsOptional()
  @Matches(/^\d{1,16}$/, {message: 'serialNo는 숫자여야 합니다'})
  serialNo?: string
}
