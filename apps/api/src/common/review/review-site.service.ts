import type {LandUsePlan} from '@archi/types'
import {Injectable, Logger} from '@nestjs/common'
import {NotFound} from 'fejl'
import {nullIfNotFound} from '@/common/utils/null-if-not-found'
import {
  toSiteContext,
  type SiteContext,
} from '@/rule/regulation-limits/utils/site-context'
import {
  zoningParts,
  type ParcelZoningParts,
} from '@/rule/regulation-limits/utils/zoning-parts'
import {VworldService} from '@/vworld/vworld.service'
import {toSiteZones, type SiteZone} from './site-zones'

/** 검토 항목이 함께 쓰는 대지 정보 */
export interface ReviewSite extends Pick<
  SiteContext,
  'address' | 'siteAreaSqm' | 'unknownZones'
> {
  zones: SiteZone[]
  plans: LandUsePlan[]
}

@Injectable()
export class ReviewSiteService {
  private readonly logger = new Logger(ReviewSiteService.name)

  constructor(private readonly vworldService: VworldService) {}

  /** 브이월드로 대지의 법정동·용도지역·면적·토지이용계획을 읽는다. */
  async getReviewSite(pnu: string, referenceDate: string): Promise<ReviewSite> {
    const [plans, characteristic, register, geometry] = await Promise.all([
      this.vworldService.getLandUsePlans({pnu}),
      this.vworldService.getLandCharacteristics({pnu}).catch(nullIfNotFound),
      this.vworldService.getLandRegister({pnu}).catch(nullIfNotFound),
      // 용도지역별 면적은 참고로 보여 주는 값이라 도형을 받지 못해도 판정은 한다.
      this.vworldService
        .getParcelZonings({pnu})
        .then(zoningParts)
        .catch((error: unknown) => this.geometryFailure(error)),
    ])
    NotFound.assert(
      plans.length > 0 || characteristic || register,
      '필지를 찾을 수 없습니다. PNU를 확인해 주세요',
    )
    const {address, siteAreaSqm, zoningDistricts, unknownZones} = toSiteContext(
      pnu,
      plans,
      characteristic,
      register,
      referenceDate,
    )
    return {
      address,
      siteAreaSqm,
      unknownZones,
      zones: toSiteZones(zoningDistricts, geometry),
      plans,
    }
  }

  /** 원본 예외에는 키가 든 URL이 있을 수 있어 오류 이름만 남긴다. */
  private geometryFailure(error: unknown): ParcelZoningParts | null {
    const name = error instanceof Error ? error.name : '알 수 없는 오류'
    this.logger.warn(`용도지역별 면적을 계산하지 못했습니다(${name})`)
    return null
  }
}
