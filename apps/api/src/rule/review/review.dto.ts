import type {IndividualReviewChange} from '@archi/types'
import {Transform} from 'class-transformer'
import {
  IsIn,
  IsInt,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  Min,
} from 'class-validator'

export class ReviewDto implements IndividualReviewChange {
  @IsIn(['초안', '확인', '수정필요', '판단보류'])
  status: IndividualReviewChange['status']

  @Transform(({value}) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Matches(/\S/)
  @MaxLength(60)
  checkedBy: string

  @IsString()
  @MaxLength(1000)
  reason: string

  @Min(0)
  @IsInt()
  version: number

  @Matches(/^[a-f0-9]{64}$/)
  token: string

  @IsUUID('4')
  requestId: string
}
