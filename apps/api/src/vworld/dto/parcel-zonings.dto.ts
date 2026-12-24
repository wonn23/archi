import type {
  AreaGeometry,
  Parcel,
  ParcelZonings,
  ZoningArea,
  ZoningLayer,
} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

const LAYERS: ZoningLayer[] = [
  '도시지역',
  '관리지역',
  '농림지역',
  '자연환경보전지역',
]
const GEOMETRY_EXAMPLE = {
  type: 'Polygon',
  coordinates: [
    [
      [1055258.52, 1791848.83],
      [1055329.28, 1791848.83],
      [1055329.28, 1791756.27],
      [1055258.52, 1791848.83],
    ],
  ],
}

/** 연속지적도 필지 한 건. */
export class ParcelDto implements Parcel {
  @ApiProperty({
    description: '필지고유번호(PNU, 19자리)',
    example: '1171010600100650021',
  })
  pnu: string

  @ApiProperty({description: '지번(지목 포함)', example: '65-21대'})
  jibun: string

  @ApiProperty({description: '주소', example: '서울특별시 송파구 신천동 65-21'})
  addr: string

  @ApiProperty({description: '지가(원/㎡)', example: '100000'})
  jiga: string

  @ApiProperty({
    description: '필지 경계(GeoJSON Polygon·MultiPolygon, EPSG:5179, [x, y] m)',
    example: GEOMETRY_EXAMPLE,
  })
  geometry: AreaGeometry
}

/** 용도지역 구역 한 건. */
export class ZoningAreaDto implements ZoningArea {
  @ApiProperty({
    description: '용도지역 레이어',
    enum: LAYERS,
    example: '도시지역',
  })
  layer: ZoningLayer

  @ApiProperty({description: '용도지역명', example: '제1종일반주거지역'})
  uname: string

  @ApiProperty({description: '시도명', example: '서울특별시'})
  sidoName: string

  @ApiProperty({description: '시군구명', example: '송파구'})
  siggName: string

  @ApiProperty({description: '고시년도', example: '2020'})
  dyear: string

  @ApiProperty({description: '고시번호', example: '123'})
  dnum: string

  @ApiProperty({
    description: '구역 경계(GeoJSON Polygon·MultiPolygon, EPSG:5179, [x, y] m)',
    example: GEOMETRY_EXAMPLE,
  })
  geometry: AreaGeometry
}

/** 필지와 그 경계 상자에 걸친 용도지역 구역. */
export class ParcelZoningsDto implements ParcelZonings {
  @ApiProperty({type: ParcelDto})
  parcel: ParcelDto

  @ApiProperty({
    description:
      '필지 경계 상자에 걸친 도시·관리·농림·자연환경보전지역 구역. 필지 밖까지 이어진 구역도 포함하므로 면적 비율은 필지 경계로 잘라 계산한다.',
    type: [ZoningAreaDto],
  })
  zonings: ZoningAreaDto[]
}
