import type {
  ParkingRequirement,
  ParkingRequirementQuery,
  ParkingRequirementRules,
  RegulationAuthorityLevel,
} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {NotFound} from 'fejl'
import {omit} from 'lodash'
import {In, Not, Repository} from 'typeorm'
import {nullIfNotFound} from '@/common/utils/null-if-not-found'
import {seoulToday} from '@/common/utils/seoul-today'
import {toFlatRule} from '@/legal/rules/utils/flat-rule'
import {
  jurisdictionCandidates,
  NATIONAL_JURISDICTION,
  USABLE_STATUSES,
} from '@/regulation-limits/utils/rules'
import {toSiteContext} from '@/regulation-limits/utils/site-context'
import {VworldService} from '@/vworld/vworld.service'
import {ParkingRequirementRule} from './entities/parking-requirement-rule.entity'
import {ORDINANCES_WITHOUT_STANDARD} from './seed/ordinances/without-standard'
import {computeParkingRequirement} from './utils/compute-parking-requirement'
import {isUrbanOrPlannedArea} from './utils/urban-area'

@Injectable()
export class ParkingRequirementsService {
  constructor(
    private readonly vworldService: VworldService,
    @InjectRepository(ParkingRequirementRule)
    private readonly rules: Repository<ParkingRequirementRule>,
  ) {}

  /** 브이월드로 대지의 법정동·용도지역을 읽고, 관할 조례(없으면 시행령) 규칙으로 최소 대수를 산출한다. */
  async getParkingRequirement(
    query: ParkingRequirementQuery,
  ): Promise<ParkingRequirement> {
    const {pnu, buildingUse, facilityAreaSqm} = query
    const referenceDate = query.referenceDate ?? seoulToday()
    // 토지이용계획이 없는 필지도 법정동을 알 수 있도록 토지특성·토지대장을 함께 읽는다.
    const [plans, characteristic, register] = await Promise.all([
      this.vworldService.getLandUsePlans({pnu}),
      this.vworldService.getLandCharacteristics({pnu}).catch(nullIfNotFound),
      this.vworldService.getLandRegister({pnu}).catch(nullIfNotFound),
    ])
    NotFound.assert(
      plans.length > 0 || characteristic || register,
      '필지를 찾을 수 없습니다. PNU를 확인해 주세요',
    )
    const {address, zoningDistricts} = toSiteContext(
      pnu,
      plans,
      characteristic,
      register,
      referenceDate,
    )
    const rules = await this.rules.find({
      relations: {rule: true},
      where: {
        rule: {
          jurisdiction: In([
            NATIONAL_JURISDICTION,
            ...(address ? jurisdictionCandidates(address) : []),
          ]),
          verificationStatus: In(USABLE_STATUSES),
        },
      },
      order: {ruleId: 'ASC'},
    })
    return computeParkingRequirement(
      {
        address,
        zoningDistricts,
        inUrbanOrPlannedArea: isUrbanOrPlannedArea(plans, zoningDistricts),
        buildingUse,
        facilityAreaSqm,
        referenceDate,
      },
      rules.map((rule) =>
        toFlatRule<ParkingRequirementRule, RegulationAuthorityLevel>(rule),
      ),
    )
  }

  /** 규칙 테이블 전체. 폐기된 것은 뺀다. 별표의 호 순서는 시드가 넣은 순서(id)를 따른다. */
  async getParkingRequirementRules(): Promise<ParkingRequirementRules> {
    const rules = await this.rules.find({
      relations: {rule: true},
      where: {rule: {verificationStatus: Not('폐기')}},
      order: {
        rule: {
          authorityLevel: 'ASC',
          jurisdiction: 'ASC',
          effectiveFrom: 'DESC',
        },
        ruleId: 'ASC',
      },
    })
    return {
      rules: rules.map((row) => {
        const rule = toFlatRule<
          ParkingRequirementRule,
          RegulationAuthorityLevel
        >(row)
        return {
          ...omit(rule, [
            'itemKey',
            'formula',
            'reviewConditions',
            'managementZones',
            'sourceText',
            'serialNo',
            'provisionId',
            'extractedBy',
            'createdAt',
          ]),
          // 주차 규칙은 늘 공포번호가 있다
          promulgationNo: rule.promulgationNo!,
        }
      }),
      uncollected: ORDINANCES_WITHOUT_STANDARD,
    }
  }
}
