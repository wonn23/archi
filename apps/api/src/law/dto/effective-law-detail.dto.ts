import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {IsOptional, IsString} from 'class-validator'

export class EffectiveLawDetailDto {
  @ApiPropertyOptional({description: '법령ID', example: '830'})
  @IsOptional()
  @IsString()
  lawId: string

  @ApiProperty({description: '조 번호', example: '000200'})
  articleNumber: string
}
