import type {RegulationLimits, RegulationLimitsQuery} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {NotFound} from 'fejl'
import {In, Repository} from 'typeorm'
import {VworldService} from '@/vworld/vworld.service'
import {RegulationLimitRule} from './entities/regulation-limit-rule.entity'
import {computeRegulationLimits} from './utils/compute-regulation-limits'
import {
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
  jurisdictionCode: rule.jurisdictionCode,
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
  ) {}

  /** 브이월드 토지이용계획·토지특성·토지대장으로 대지를 읽고, 규칙 테이블로 건폐율·용적률 법정 한도를 산출한다. */
  async getRegulationLimits(
    query: RegulationLimitsQuery,
  ): Promise<RegulationLimits> {
    const referenceDate = query.referenceDate ?? seoulToday()
    const [plans, characteristic, register, rules] = await Promise.all([
      this.vworldService.getLandUsePlans({pnu: query.pnu}),
      // 토지이용계획에 세분 용도지역이 없는 필지가 있어 토지특성의 용도지역명도 함께 읽는다.
      this.vworldService
        .getLandCharacteristics({pnu: query.pnu})
        .catch(nullIfNotFound),
      // 대장 면적이 없어도 한도(%)는 산출할 수 있다. 면적 상한만 비운다.
      this.vworldService
        .getLandRegister({pnu: query.pnu})
        .catch(nullIfNotFound),
      this.rules.find({
        where: {
          jurisdictionCode: In([NATIONAL_JURISDICTION, query.pnu.slice(0, 5)]),
          verificationStatus: In(USABLE_STATUSES),
        },
      }),
    ])
    const site = toSiteContext(
      query.pnu,
      plans,
      characteristic,
      register,
      referenceDate,
    )
    return computeRegulationLimits(site, rules.map(toRuleData))
  }
}
