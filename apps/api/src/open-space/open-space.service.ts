import type {OpenSpaceReviewQuery, ReviewItem} from '@archi/types'
import {Injectable, Logger} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {NotFound} from 'fejl'
import {In, Repository} from 'typeorm'
import {nullIfNotFound} from '@/common/utils/null-if-not-found'
import {seoulToday} from '@/common/utils/seoul-today'
import {
  jurisdictionCandidates,
  NATIONAL_JURISDICTION,
  USABLE_STATUSES,
} from '@/regulation-limits/utils/rules'
import {toSiteContext} from '@/regulation-limits/utils/site-context'
import {
  zoningParts,
  type ParcelZoningParts,
} from '@/regulation-limits/utils/zoning-parts'
import {VworldService} from '@/vworld/vworld.service'
import {OpenSpaceRule} from './entities/open-space-rule.entity'
import {isInDistrictPlanArea} from './utils/district-plan'
import {toOpenSpaceZones} from './utils/open-space-zones'
import {reviewOpenSpace, type OpenSpaceInput} from './utils/review-open-space'

@Injectable()
export class OpenSpaceService {
  private readonly logger = new Logger(OpenSpaceService.name)

  constructor(
    private readonly vworldService: VworldService,
    @InjectRepository(OpenSpaceRule)
    private readonly rules: Repository<OpenSpaceRule>,
  ) {}

  /** 브이월드로 대지의 법정동·용도지역·면적을 읽고, 규칙 테이블로 공개공지 설치 대상인지와 최소 면적을 판정한다. */
  async getOpenSpaceReview(query: OpenSpaceReviewQuery): Promise<ReviewItem> {
    const {pnu, buildingUse, grossFloorArea, groundFloors, siteArea} = query
    const referenceDate = query.referenceDate ?? seoulToday()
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
    const rules = await this.rules.find({
      where: {
        jurisdiction: In([
          NATIONAL_JURISDICTION,
          ...(address ? jurisdictionCandidates(address) : []),
        ]),
        verificationStatus: In(USABLE_STATUSES),
      },
      order: {id: 'ASC'},
    })
    return reviewOpenSpace(
      {
        address,
        zones: toOpenSpaceZones(zoningDistricts, geometry),
        unknownZones,
        inDistrictPlanArea: isInDistrictPlanArea(plans),
        buildingUse,
        grossFloorArea,
        groundFloors: groundFloors ? Number(groundFloors) : null,
        siteArea: this.toSiteArea(siteArea, siteAreaSqm),
        referenceDate,
      },
      rules,
    )
  }

  private toSiteArea(
    entered: string | undefined,
    registered: string | null,
  ): OpenSpaceInput['siteArea'] {
    if (entered) return {sqm: entered, from: '입력'}
    return registered ? {sqm: registered, from: '토지대장'} : null
  }

  /** 원본 예외에는 키가 든 URL이 있을 수 있어 오류 이름만 남긴다. */
  private geometryFailure(error: unknown): ParcelZoningParts | null {
    const name = error instanceof Error ? error.name : '알 수 없는 오류'
    this.logger.warn(`용도지역별 면적을 계산하지 못했습니다(${name})`)
    return null
  }
}
