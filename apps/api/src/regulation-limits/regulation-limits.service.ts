import {nullIfNotFound} from '@/common/utils/null-if-not-found'
import {seoulToday} from '@/common/utils/seoul-today'
import {
  NOT_LINKED,
  ProvisionRevisionService,
} from '@/legal/document/provision-revision.service'
import {toFlatRule, type FlatRule} from '@/legal/rules/utils/flat-rule'
import {VworldService} from '@/vworld/vworld.service'
import type {
  BuildingOrdinanceClauseRow,
  ProvisionRevision,
  RegulationAuthorityLevel,
  RegulationLimitRuleRow,
  RegulationLimits,
  RegulationLimitsQuery,
} from '@archi/types'
import {Injectable, Logger} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {omit, orderBy} from 'lodash'
import {In, Not, Repository} from 'typeorm'
import {BuildingOrdinanceClause} from './entities/building-ordinance-clause.entity'
import {RegulationLimitRule} from './entities/regulation-limit-rule.entity'
import {
  computeRegulationLimits,
  type ZoningGeometry,
} from './utils/compute-regulation-limits'
import {
  jurisdictionCandidates,
  NATIONAL_JURISDICTION,
  trimDecimal,
  USABLE_STATUSES,
  type RegulationLimitRuleData,
} from './utils/rules'
import {toFlatClause} from './utils/flat-clause'
import {toSiteContext} from './utils/site-context'
import {zoningParts} from './utils/zoning-parts'

const toFlatLimitRule = (rule: RegulationLimitRule) =>
  toFlatRule<RegulationLimitRule, RegulationAuthorityLevel>(rule)

const errorName = (error: unknown): string =>
  error instanceof Error ? error.name : '알 수 없는 오류'

const toRuleData = (
  rule: FlatRule<RegulationLimitRule, RegulationAuthorityLevel>,
  revision: ProvisionRevision = NOT_LINKED,
): RegulationLimitRuleData => ({
  id: rule.id,
  metric: rule.metric,
  zoningDistrict: rule.zoningDistrict,
  authorityLevel: rule.authorityLevel,
  jurisdiction: rule.jurisdiction,
  maxPercent: trimDecimal(rule.maxPercent),
  minPercent: rule.minPercent === null ? null : trimDecimal(rule.minPercent),
  conditionFlag: rule.conditionFlag,
  conditionNote: rule.conditionNote,
  provisos: rule.provisos,
  sourceTitle: rule.sourceTitle,
  sourceArticle: rule.sourceArticle,
  sourceUrl: rule.sourceUrl,
  sourceText: rule.sourceText,
  effectiveFrom: rule.effectiveFrom,
  effectiveTo: rule.effectiveTo,
  verificationStatus: rule.verificationStatus,
  revision,
})

@Injectable()
export class RegulationLimitsService {
  private readonly logger = new Logger(RegulationLimitsService.name)

  constructor(
    private readonly vworldService: VworldService,
    private readonly revisionService: ProvisionRevisionService,
    @InjectRepository(RegulationLimitRule)
    private readonly rules: Repository<RegulationLimitRule>,
    @InjectRepository(BuildingOrdinanceClause)
    private readonly clauses: Repository<BuildingOrdinanceClause>,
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
    // 전국 시행령 규칙과, 법정동명의 앞부분(시도·시군)이 같은 지자체의 조례 규칙만 읽는다.
    const rows = await this.rules.find({
      relations: {rule: {provisions: true}},
      where: {
        rule: {
          jurisdiction: In([
            NATIONAL_JURISDICTION,
            ...(site.address ? jurisdictionCandidates(site.address) : []),
          ]),
          verificationStatus: In(USABLE_STATUSES),
        },
      },
      order: {ruleId: 'ASC'},
    })
    const rules = rows.map(toFlatLimitRule)
    const revisions = await this.revisionService.getRevisions(
      rules.flatMap(({provisionId}) => provisionId ?? []),
      referenceDate,
    )
    const abolitions = await this.revisionService.getAbolitions(
      rules.flatMap(({authorityLevel, serialNo, provisionId}) =>
        authorityLevel === '조례' && !provisionId ? (serialNo ?? []) : [],
      ),
      referenceDate,
    )
    return computeRegulationLimits(
      site,
      rules.map((rule) =>
        toRuleData(
          rule,
          rule.provisionId
            ? revisions.get(rule.provisionId)
            : abolitions.get(rule.serialNo ?? ''),
        ),
      ),
      geometry,
      siteArea ?? null,
      {buildingArea, floorAreaForFar, zonePlans},
    )
  }

  /** 규칙 테이블 전체(폐기 제외). 관할·지역·항목 순으로 정렬한다. */
  async getRegulationLimitRules(): Promise<RegulationLimitRuleRow[]> {
    const rules = await this.rules.find({
      relations: {rule: true},
      where: {rule: {verificationStatus: Not('폐기')}},
    })
    // 정렬 기준이 두 테이블에 나뉘어 있어 관할, 지역, 항목 순서는 읽은 뒤에 맞춘다
    return orderBy(
      rules.map(toFlatLimitRule),
      ['jurisdiction', 'zoningDistrict', 'metric', 'effectiveFrom'],
      ['asc', 'asc', 'asc', 'desc'],
    ).map((rule) => {
      const data = toRuleData(rule)
      return omit(data, ['conditionFlag', 'revision'])
    })
  }

  /** 건축조례 조문 테이블 전체. 폐기된 것은 뺀다. */
  async getBuildingOrdinanceClauses(): Promise<BuildingOrdinanceClauseRow[]> {
    const clauses = await this.clauses.find({
      relations: {rule: true},
      where: {rule: {verificationStatus: Not('폐기')}},
      order: {
        rule: {jurisdiction: 'ASC', effectiveFrom: 'DESC'},
        ruleId: 'ASC',
      },
    })
    return clauses.map((clause) =>
      omit(toFlatClause(clause), ['serialNo', 'createdAt']),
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
