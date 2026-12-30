import {nullIfNotFound} from '@/common/utils/null-if-not-found'
import {seoulToday} from '@/common/utils/seoul-today'
import {isBlocked} from '@/rule/utils/apply-rule-state'
import {RuleQueryService} from '@/rule/rule-query.service'
import {VworldService} from '@/vworld/vworld.service'
import type {
  RegulationLimitRuleRow,
  RegulationLimits,
  RegulationLimitsQuery,
} from '@archi/types'
import {Injectable, Logger} from '@nestjs/common'
import {omit, orderBy} from 'lodash'
import {
  computeRegulationLimits,
  type ZoningGeometry,
} from './utils/compute-regulation-limits'
import {toSiteContext} from './utils/site-context'
import {toLimitRule} from './utils/to-limit-rule'
import {zoningParts} from './utils/zoning-parts'

const errorName = (error: unknown): string =>
  error instanceof Error ? error.name : '알 수 없는 오류'

@Injectable()
export class RegulationLimitsService {
  private readonly logger = new Logger(RegulationLimitsService.name)

  constructor(
    private readonly vworldService: VworldService,
    private readonly ruleQueryService: RuleQueryService,
  ) {}

  /** 브이월드 토지이용계획·토지특성·토지대장으로 대지를 읽고, 규칙 테이블로 건폐율·용적률 법정 한도를 산출한다. */
  async getRegulationLimits(
    query: RegulationLimitsQuery,
  ): Promise<RegulationLimits> {
    const {
      pnu,
      siteArea,
      referenceDate = seoulToday(),
      buildingArea,
      floorAreaForFar,
      zonePlans,
    } = query
    const [plans, characteristic, register, geometry] = await Promise.all([
      this.vworldService.getLandUsePlans({pnu}),
      // 토지이용계획에 세분 용도지역이 없는 필지가 있어 토지특성의 용도지역명도 함께 읽는다.
      this.vworldService.getLandCharacteristics({pnu}).catch(nullIfNotFound),
      // 대장 면적이 없어도 한도(%)는 산출할 수 있다. 면적 상한만 비운다.
      this.vworldService.getLandRegister({pnu}).catch(nullIfNotFound),
      // 복수용도지역 면적 계산용. 실패해도 한도(%)는 산출하고 실패를 검토 사유로 남긴다.
      this.vworldService
        .getParcelZonings({pnu})
        .then(zoningParts)
        .catch((error: unknown) => this.geometryFailure(error)),
    ])
    const site = toSiteContext(
      pnu,
      plans,
      characteristic,
      register,
      referenceDate,
    )
    const rules = await this.ruleQueryService.findCurrentRules({
      type: '건폐율용적률',
      pnu,
      referenceDate,
    })
    const {address} = site
    return computeRegulationLimits(
      site,
      // 주소를 모르면 어느 지자체의 조례인지 화면에 보일 수 없어 시행령 규칙만 쓴다
      rules
        .filter(({regionCode}) => regionCode === '' || address !== null)
        .map((rule) => toLimitRule(rule, address)),
      geometry,
      siteArea ?? null,
      {buildingArea, floorAreaForFar, zonePlans},
    )
  }

  /** 오늘 산출에 쓰는 규칙 전체. 관할·지역·항목 순으로 정렬한다. */
  async getRegulationLimitRules(): Promise<RegulationLimitRuleRow[]> {
    const rules = await this.ruleQueryService.findCurrentRules({
      type: '건폐율용적률',
      referenceDate: seoulToday(),
    })
    const rows = rules
      .filter((rule) => !isBlocked(rule))
      .map((rule) => toLimitRule(rule, null))
    return orderBy(rows, ['jurisdiction', 'zoningDistrict', 'metric']).map(
      (row) =>
        omit(row, ['conditionFlag', 'revision', 'reviewReason', 'blocked']),
    )
  }

  /** 도형 조회·면적 계산 실패를 검토 사유로 바꾸고 로그에 남긴다. 원본 예외에는 키가 든 URL이 있을 수 있어 오류 이름만 쓴다. */
  private geometryFailure(error: unknown): ZoningGeometry {
    const name = errorName(error)
    this.logger.warn(`용도지역별 면적을 계산하지 못했습니다(${name})`)
    return {
      failureReason: `필지·용도지역 도형을 가져오지 못해 용도지역별 면적을 계산하지 못했습니다(${name}).`,
    }
  }
}
