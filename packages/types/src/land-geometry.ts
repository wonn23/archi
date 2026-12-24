/** 좌표(EPSG:5179, m). [x(동쪽), y(북쪽)] 순서다. 면적을 ㎡로 바로 계산하기 위해 투영 좌표계로 받는다. */
export type Position = [number, number]

/** 필지·용도지역 경계. GeoJSON의 Polygon·MultiPolygon 이다. */
export type AreaGeometry =
  | {type: 'Polygon'; coordinates: Position[][]}
  | {type: 'MultiPolygon'; coordinates: Position[][][]}

/** 경계 상자 [최소x, 최소y, 최대x, 최대y](EPSG:5179). */
export type Bbox = [number, number, number, number]

/** 용도지역 레이어. 브이월드 도시지역·관리지역·농림지역·자연환경보전지역 데이터셋 하나씩이다. */
export type ZoningLayer =
  '도시지역' | '관리지역' | '농림지역' | '자연환경보전지역'

/** 필지 경계 조회 요청(GET /api/continuous-cadastral-map). */
export interface ParcelQuery {
  /** 필지고유번호(19자리) */
  pnu: string
}

/** 연속지적도의 필지 하나. */
export interface Parcel {
  pnu: string
  jibun: string // 지번(지목 포함. 예: 2-1대)
  addr: string // 주소
  jiga: string // 지가(원/㎡)
  geometry: AreaGeometry
}

/** 용도지역 구역 하나. 필지 경계 상자에 걸친 구역이라 필지 밖까지 이어질 수 있다. */
export interface ZoningArea {
  layer: ZoningLayer
  uname: string // 용도지역명(예: 제1종일반주거지역)
  sidoName: string // 시도명
  siggName: string // 시군구명
  dyear: string // 고시년도
  dnum: string // 고시번호
  geometry: AreaGeometry
}

/** 필지와, 필지 경계 상자에 걸친 용도지역 구역. 복수용도지역 면적 비율 계산의 입력이다. */
export interface ParcelZonings {
  parcel: Parcel
  zonings: ZoningArea[]
}
