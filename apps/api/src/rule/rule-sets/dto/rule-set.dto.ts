import type {
  RuleSetStatusChange,
  RulesQuery,
  LegalChangeRuleType,
} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'
import {Transform} from 'class-transformer'
import {IsIn, IsNotEmpty, IsString, Matches, MaxLength} from 'class-validator'

const RULE_TYPES: LegalChangeRuleType[] = [
  '건폐율용적률',
  '높이제한',
  '건물용도',
  '대지안의공지',
  '공개공지',
  '부설주차장',
]
const STATUSES: RuleSetStatusChange['status'][] = ['초안', '확인']

export class RulesQueryDto implements RulesQuery {
  @ApiProperty({description: '규칙 종류', enum: RULE_TYPES})
  @IsIn(RULE_TYPES, {message: '규칙 종류가 올바르지 않습니다'})
  type: LegalChangeRuleType
}

export class RuleSetParamDto {
  @ApiProperty({description: '규칙 묶음 id', example: '10'})
  @Matches(/^\d{1,18}$/, {message: '규칙 묶음 id는 숫자여야 합니다'})
  id: string
}

export class RuleSetStatusChangeDto implements RuleSetStatusChange {
  @ApiProperty({
    description: '바꿀 상태(확인: 원문과 대조함, 초안: 확인을 되돌림)',
    enum: STATUSES,
  })
  @IsIn(STATUSES, {message: '상태는 초안이나 확인이어야 합니다'})
  status: RuleSetStatusChange['status']

  @ApiProperty({description: '처리한 사람', example: '홍길동'})
  @Transform(({value}: {value: unknown}) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({message: '확인한 사람을 입력해야 합니다'})
  @IsNotEmpty({message: '확인한 사람을 입력해야 합니다'})
  @MaxLength(30, {message: '확인한 사람은 30자 이내여야 합니다'})
  checkedBy: string
}
