import type {RegulationLimitsQuery} from '@archi/types'
import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import Decimal from 'decimal.js'
import {Transform} from 'class-transformer'
import {ValidateBy, IsDateString, IsOptional, Matches} from 'class-validator'

const AREA = /^\d{1,9}(\.\d{1,4})?$/
const omitEmpty = Transform(({value}: {value: unknown}) =>
  value === '' ? undefined : value,
)
const POSITIVE_DECIMAL = /^(?!0+(\.0+)?$)\d{1,9}(\.\d{1,4})?$/

/** 법정 한도 조회 요청. */
export class RegulationLimitsQueryDto implements RegulationLimitsQuery {
  @ApiProperty({
    description: '필지고유번호(PNU, 19자리)',
    example: '4715010500102980003',
  })
  @Matches(/^\d{19}$/, {message: 'PNU는 19자리 숫자여야 합니다'})
  pnu: string

  @ApiPropertyOptional({
    description: '대지면적(㎡). 없으면 토지대장 면적을 쓴다',
    example: '5859.6',
  })
  @IsOptional()
  @omitEmpty
  @Matches(POSITIVE_DECIMAL, {
    message: '대지면적은 0보다 큰 숫자(㎡, 소수점 넷째 자리까지)여야 합니다',
  })
  siteArea?: string

  @ApiPropertyOptional({
    description: '법규 기준일(YYYY-MM-DD). 없으면 오늘(한국 시간)이다.',
    example: '2026-12-17',
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: '기준일은 YYYY-MM-DD 형식이어야 합니다',
  })
  @IsDateString({strict: true}, {message: '기준일이 올바른 날짜가 아닙니다'})
  referenceDate?: string

  @ApiPropertyOptional({
    description: '건축면적(㎡), 0 이상 소수 4자리 이내',
    example: '550',
  })
  @omitEmpty
  @IsOptional()
  @Matches(AREA, {
    message:
      '건축면적은 0 이상 숫자(㎡, 정수 9자리·소수 4자리 이내)여야 합니다',
  })
  buildingArea?: string

  @ApiPropertyOptional({
    description:
      '용도지역별 계획 면적 JSON 배열(name, buildingArea, floorAreaForFar)',
  })
  @IsOptional()
  @ValidateBy(
    {
      name: 'zonePlans',
      validator: {
        validate: (value: unknown, args) => {
          if (typeof value !== 'string' || value.length > 6000) return false
          try {
            const rows: unknown = JSON.parse(value)
            if (!Array.isArray(rows) || !rows.length || rows.length > 40)
              return false
            const names = new Set<string>()
            let total = new Decimal(0)
            for (const row of rows) {
              if (!row || typeof row !== 'object' || Array.isArray(row))
                return false
              const {name, buildingArea, floorAreaForFar} = row
              if (
                typeof name !== 'string' ||
                !name.trim() ||
                name.length > 80 ||
                names.has(name)
              )
                return false
              names.add(name)
              for (const area of [buildingArea, floorAreaForFar])
                if (
                  area !== undefined &&
                  (typeof area !== 'string' || !AREA.test(area))
                )
                  return false
              total = total.plus(floorAreaForFar ?? 0)
            }
            const {grossFloorArea} = args?.object as RegulationLimitsQuery
            return !grossFloorArea || total.lte(grossFloorArea)
          } catch {
            return false
          }
        },
      },
    },
    {message: '용도지역 이름, 계획 면적 및 전체 연면적을 확인하세요.'},
  )
  zonePlans?: string

  @ApiPropertyOptional({
    description: '전체 연면적(㎡), 0 이상 소수 4자리 이내',
    example: '550',
  })
  @omitEmpty
  @IsOptional()
  @Matches(AREA, {
    message:
      '전체 연면적은 0 이상 숫자(㎡, 정수 9자리·소수 4자리 이내)여야 합니다',
  })
  grossFloorArea?: string

  @ApiPropertyOptional({
    description: '용적률 산정용 연면적(㎡), 0 이상 소수 4자리 이내',
    example: '550',
  })
  @omitEmpty
  @IsOptional()
  @Matches(AREA, {
    message:
      '용적률 산정용 연면적은 0 이상 숫자(㎡, 정수 9자리·소수 4자리 이내)여야 합니다',
  })
  @ValidateBy(
    {
      name: 'withinGrossArea',
      validator: {
        validate: (value: unknown, args) => {
          const {grossFloorArea} = args?.object as RegulationLimitsQuery
          return (
            typeof value !== 'string' ||
            !AREA.test(value) ||
            typeof grossFloorArea !== 'string' ||
            !AREA.test(grossFloorArea) ||
            new Decimal(value).lte(grossFloorArea)
          )
        },
      },
    },
    {message: '용적률 산정용 연면적은 전체 연면적을 넘을 수 없습니다'},
  )
  floorAreaForFar?: string
}
