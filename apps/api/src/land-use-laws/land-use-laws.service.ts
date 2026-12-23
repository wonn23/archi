import type {LandUseLaw, LandUseLawsQuery} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {uniq} from 'lodash'
import {DataGoService} from '@/data-go/data-go.service'
import {EumService} from '@/eum/eum.service'
import {toLandUseLaws} from './utils/land-use-laws'
import {sortLandUseLaws} from './utils/zoning-order'

// 지역지구의 근거 법령명만 필요할 때 넘기는 용도. 근거 법령명은 용도와 상관없이 같다.
const REF_LAW_LAND_USE_NM = '다세대주택'

@Injectable()
export class LandUseLawsService {
  constructor(
    private readonly eum: EumService,
    private readonly dataGo: DataGoService,
  ) {}

  /** 시군구의 지역지구별로 토지이용을 규제하는 법령·조례 조문. 조문은 토지이음, 정렬에 쓰는 근거 법령명은 공공데이터포털에서 가져온다. */
  async getLandUseLaws(query: LandUseLawsQuery): Promise<LandUseLaw[]> {
    const {areaCd} = query
    const ucodeList = uniq(query.ucodeList)
    const [laws, regulations] = await Promise.all([
      this.eum.getLaws({areaCd, ucodeList}),
      this.dataGo.getLandUseRegulations({
        areaCd,
        ucodeList,
        landUseNm: REF_LAW_LAND_USE_NM,
      }),
    ])
    return sortLandUseLaws(toLandUseLaws(laws.items), regulations)
  }
}
