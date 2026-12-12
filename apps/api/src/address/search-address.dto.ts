import {Type} from 'class-transformer'
import {IsInt, IsString, Length, Max, Min} from 'class-validator'

export class SearchAddressDto {
  @IsString()
  @Length(2, 80)
  keyword: string

  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  size = 10
}
