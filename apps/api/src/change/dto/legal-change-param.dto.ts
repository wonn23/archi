import type {LegalChangeDecision} from '@archi/types'
import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {Transform} from 'class-transformer'
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator'

const DECISIONS: LegalChangeDecision['status'][] = [
  '영향없음',
  '교체함',
  '대기',
]

const trim = ({value}: {value: unknown}) =>
  typeof value === 'string' ? value.trim() : value

/** 개정 기록 하나를 가리키는 경로 값. */
export class LegalChangeParamDto {
  @ApiProperty({description: '개정 기록 id', example: '10'})
  @Matches(/^\d{1,18}$/, {message: '개정 기록 id는 숫자여야 합니다'})
  id: string
}

export class LegalChangeRuleParamDto extends LegalChangeParamDto {
  @ApiProperty({description: '규칙 묶음 id', example: '10'})
  @Matches(/^\d{1,18}$/, {message: '규칙 묶음 id는 숫자여야 합니다'})
  ruleSetId: string
}

export class LegalChangeDecisionDto implements LegalChangeDecision {
  @ApiProperty({
    description:
      '처리 결과(영향없음: 규칙을 계속 씀, 교체함: 개정 시행일부터 쓰지 않음, 대기: 처리를 되돌림)',
    enum: DECISIONS,
  })
  @IsIn(DECISIONS, {
    message: '처리 결과는 영향없음, 교체함, 대기 중 하나여야 합니다',
  })
  status: LegalChangeDecision['status']

  @ApiProperty({description: '처리한 사람', example: '홍길동'})
  @Transform(trim)
  @IsString({message: '확인한 사람을 입력해야 합니다'})
  @IsNotEmpty({message: '확인한 사람을 입력해야 합니다'})
  @MaxLength(30, {message: '확인한 사람은 30자 이내여야 합니다'})
  doneBy: string

  @ApiPropertyOptional({description: '메모', example: '문구만 바뀜'})
  @IsOptional()
  @Transform(trim)
  @IsString({message: '메모는 글이어야 합니다'})
  @MaxLength(500, {message: '메모는 500자 이내여야 합니다'})
  note?: string
}
