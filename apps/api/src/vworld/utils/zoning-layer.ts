/** 브이월드 용도지역 레이어(도시·관리·농림·자연환경보전지역) 요청 주소와 응답 해석. */
import type {Bbox, ZoningArea, ZoningLayer} from '@archi/types'
import {ZONING_LAYERS} from '@/vworld/constants/vworld-url'
import {dataUrl, parseFeatures} from '@/vworld/utils/data-features'

/** 경계 상자에 걸친 용도지역 구역을 찾는 요청 URL. BOX 좌표는 요청의 crs(EPSG:5179)를 따른다. */
export const zoningLayerUrl = (
  layer: ZoningLayer,
  bbox: Bbox,
  key: string,
  domain?: string,
): string =>
  dataUrl(
    ZONING_LAYERS[layer],
    {geomFilter: `BOX(${bbox.join(',')})`},
    key,
    domain,
  )

export const parseZoningAreas = (
  layer: ZoningLayer,
  body: unknown,
): ZoningArea[] =>
  parseFeatures(body).map(({properties, geometry}) => {
    const {uname, sido_name, sigg_name, dyear, dnum} = properties
    return {
      layer,
      uname: uname ?? '',
      sidoName: sido_name ?? '',
      siggName: sigg_name ?? '',
      dyear: dyear ?? '',
      dnum: dnum ?? '',
      geometry,
    }
  })
