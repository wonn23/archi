import {VworldService} from '@/vworld/vworld.service'
import type {
  BuildingOrdinanceClauseRow,
  RegulationLimitRuleRow,
  RegulationLimits,
  RegulationLimitsQuery,
} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {NotFound} from 'fejl'
import {omit} from 'lodash'
import {In, Not, Repository} from 'typeorm'
import {BuildingOrdinanceClause} from './entities/building-ordinance-clause.entity'
import {RegulationLimitRule} from './entities/regulation-limit-rule.entity'
import {computeRegulationLimits} from './utils/compute-regulation-limits'
import {
  jurisdictionCandidates,
  NATIONAL_JURISDICTION,
  trimDecimal,
  USABLE_STATUSES,
  type RegulationLimitRuleData,
} from './utils/rules'
import {toSiteContext} from './utils/site-context'

/** 오늘 날짜(한국 시간, YYYY-MM-DD) */
const seoulToday = (): string =>
  new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Seoul'}).format(new Date())

/** 찾는 기록이 없으면 null. 연결 오류 등 다른 오류는 그대로 던진다. */
const nullIfNotFound = (error: unknown): null => {
  if (error instanceof NotFound) return null
  throw error
}

const toRuleData = (rule: RegulationLimitRule): RegulationLimitRuleData => ({
  id: String(rule.id),
  metric: rule.metric,
  zoningDistrict: rule.zoningDistrict,
  authorityLevel: rule.authorityLevel,
  jurisdiction: rule.jurisdiction,
  maxPercent: trimDecimal(rule.maxPercent),
  minPercent: rule.minPercent === null ? null : trimDecimal(rule.minPercent),
  conditionFlag: rule.conditionFlag,
  conditionNote: rule.conditionNote,
  sourceTitle: rule.sourceTitle,
  sourceArticle: rule.sourceArticle,
  sourceUrl: rule.sourceUrl,
  sourceText: rule.sourceText,
  effectiveFrom: rule.effectiveFrom,
  effectiveTo: rule.effectiveTo,
  verificationStatus: rule.verificationStatus,
})

@Injectable()
export class RegulationLimitsService {
  constructor(
    private readonly vworldService: VworldService,
    @InjectRepository(RegulationLimitRule)
    private readonly rules: Repository<RegulationLimitRule>,
    @InjectRepository(BuildingOrdinanceClause)
    private readonly clauses: Repository<BuildingOrdinanceClause>,
  ) {}

  /** 브이월드 토지이용계획·토지특성·토지대장으로 대지를 읽고, 규칙 테이블로 건폐율·용적률 법정 한도를 산출한다. */
  async getRegulationLimits(
    query: RegulationLimitsQuery,
  ): Promise<RegulationLimits> {
    const referenceDate = query.referenceDate ?? seoulToday()
    const [plans, characteristic, register] = await Promise.all([
      this.vworldService.getLandUsePlans({pnu: query.pnu}),
      // 토지이용계획에 세분 용도지역이 없는 필지가 있어 토지특성의 용도지역명도 함께 읽는다.
      this.vworldService
        .getLandCharacteristics({pnu: query.pnu})
        .catch(nullIfNotFound),
      // 대장 면적이 없어도 한도(%)는 산출할 수 있다. 면적 상한만 비운다.
      this.vworldService
        .getLandRegister({pnu: query.pnu})
        .catch(nullIfNotFound),
    ])
    const site = toSiteContext(
      query.pnu,
      plans,
      characteristic,
      register,
      referenceDate,
    )
    // 전국 시행령 규칙과, 법정동명의 앞부분(시도·시군)이 같은 지자체의 조례 규칙만 읽는다.
    const rules = await this.rules.find({
      where: {
        jurisdiction: In([
          NATIONAL_JURISDICTION,
          ...(site.address ? jurisdictionCandidates(site.address) : []),
        ]),
        verificationStatus: In(USABLE_STATUSES),
      },
    })
    return computeRegulationLimits(site, rules.map(toRuleData))
  }

  /** 규칙 테이블 전체(폐기 제외). 관할·지역·항목 순으로 정렬한다. */
  async getRegulationLimitRules(): Promise<RegulationLimitRuleRow[]> {
    const rules = await this.rules.find({
      where: {verificationStatus: Not('폐기')},
      order: {
        jurisdiction: 'ASC',
        zoningDistrict: 'ASC',
        metric: 'ASC',
        effectiveFrom: 'DESC',
      },
    })
    return rules.map((rule) => {
      const data = toRuleData(rule)
      return omit(data, 'conditionFlag')
    })
  }

  /** 건축조례 조문 테이블 전체. 폐기된 것은 뺀다. */
  async getBuildingOrdinanceClauses(): Promise<BuildingOrdinanceClauseRow[]> {
    const clauses = await this.clauses.find({
      where: {verificationStatus: Not('폐기')},
      order: {jurisdiction: 'ASC', effectiveFrom: 'DESC', id: 'ASC'},
    })
    return clauses.map((clause) => ({
      ...omit(clause, ['officialId', 'createdAt']),
      id: String(clause.id),
    }))
  }
}
