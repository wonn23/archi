import type {LawKind} from '@/law/entities/law.entity'
import type {ChunkMatch} from '@/law/law-chunk.service'
import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {Type} from 'class-transformer'
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator'

export class ChunkSearchRequestDto {
  @ApiProperty({
    description: '찾을 내용. 문장으로 적어도 된다',
    example: '제2종일반주거지역의 용적률은 몇 퍼센트까지인가요?',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  question: string

  @ApiPropertyOptional({description: '보여 줄 조각 수', default: 5})
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 5

  @ApiPropertyOptional({
    description: '이 법에서만 찾는다. 없으면 조각을 저장한 모든 법에서 찾는다',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  lawName?: string

  @ApiPropertyOptional({
    description: '이 종류의 법에서만 찾는다',
    enum: ['법령', '행정규칙', '자치법규'],
  })
  @IsOptional()
  @IsIn(['법령', '행정규칙', '자치법규'])
  kind?: LawKind

  @ApiPropertyOptional({
    description:
      '대지의 지역코드나 PNU. 국가 법령과 이 지역을 관할하는 조례에서만 찾는다. 예: 김천 47150, 구미 47190, 포항 4711, 대구 27',
  })
  @IsOptional()
  @Matches(/^\d{2,19}$/, {message: '지역코드는 숫자 2자리 이상이어야 합니다'})
  regionCode?: string
}

export class FoundChunkDto {
  @ApiProperty({description: '순위', example: 1})
  rank: number

  @ApiProperty({
    description:
      '찾은 방법. 질문에 적힌 조문 번호로 찾은 조각이 유사도로 찾은 조각보다 앞에 온다',
    enum: ['번호', '벡터', '단어'],
  })
  matchedBy: ChunkMatch

  @ApiProperty({
    description: '질문과의 유사도. 1에 가까울수록 비슷하다',
    example: 0.71,
  })
  score: number

  @ApiProperty({description: '법 이름'})
  lawName: string

  @ApiProperty({description: '조·별표 번호', example: '제85조'})
  path: string

  @ApiProperty({description: '조·별표 제목'})
  title: string

  @ApiProperty({description: '같은 조·별표 안에서 몇 번째 조각인지. 0부터'})
  seq: number

  @ApiProperty({description: '조각의 글'})
  content: string

  @ApiProperty({description: '법제처 원문 주소'})
  sourceUrl: string
}

export class ChunkLawStatusDto {
  @ApiProperty({description: '법 이름'})
  lawName: string

  @ApiProperty({description: '임베딩 모델', example: 'bge-m3'})
  embeddingModel: string

  @ApiProperty({description: '조각이 있는 조문·별표·부칙 수'})
  provisionCount: number

  @ApiProperty({description: '조각 수'})
  chunkCount: number
}

export class ChunkStatusDto {
  @ApiProperty({description: '지금 설정된 임베딩 모델', example: 'bge-m3'})
  currentModel: string

  @ApiProperty({description: '저장한 조각 수. 모든 모델을 더한다'})
  chunkCount: number

  @ApiProperty({description: '법마다의 상태', type: [ChunkLawStatusDto]})
  laws: ChunkLawStatusDto[]
}
