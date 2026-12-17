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

  /** 브이월드 토지이용계획·토지대장으로 대지를 읽고, 규칙 테이블로 건폐율·용적률 법정 한도를 산출한다. */
  async getRegulationLimits(
    query: RegulationLimitsQuery,
  ): Promise<RegulationLimits> {
    const referenceDate = query.referenceDate ?? seoulToday()
    const [plans, register, rules] = await Promise.all([
      this.vworldService.getLandUsePlans({pnu: query.pnu}),
      // 대장 면적이 없어도 한도(%)는 산출할 수 있다. 면적 상한만 비운다.
      this.vworldService.getLandRegister({pnu: query.pnu}).catch((error) => {
        if (error instanceof NotFound) return null
        throw error
      }),
      this.rules.find({
        where: {
          jurisdictionCode: In([NATIONAL_JURISDICTION, query.pnu.slice(0, 5)]),
          verificationStatus: In(USABLE_STATUSES),
        },
      }),
    ])
    const site = toSiteContext(query.pnu, plans, register, referenceDate)
    return computeRegulationLimits(site, rules.map(toRuleData))
  }
}
