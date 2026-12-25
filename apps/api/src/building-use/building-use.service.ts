import type {BuildingUseReviewQuery, ReviewItem} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {groupBy, maxBy} from 'lodash'
import {In, Like, Repository} from 'typeorm'
import {ReviewSiteService} from '@/common/review/review-site.service'
import {seoulToday} from '@/common/utils/seoul-today'
import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {LegalProvision} from '@/legal/document/entities/legal-provision.entity'
import {documentSourceUrl} from '@/legal/document/utils/document-source-url'
import {versionInForce} from '@/legal/document/utils/provision-revision'
import {jurisdictionCandidates} from '@/regulation-limits/utils/rules'
import {normalizeText} from './utils/annex'
import {findOverlays} from './utils/overlays'
import {
  reviewBuildingUse,
  type BuildingUseInput,
  type OrdinanceAnnex,
} from './utils/review-building-use'
import {readZoneAnnexes} from './utils/zone-annexes'

const PLANNING_DECREE = '국토의 계획 및 이용에 관한 법률 시행령'
const BUILDING_DECREE = '건축법 시행령'

/** 성장관리계획이나 지구단위계획이 수립된 지역 */
const PLAN_AREA = /성장관리계획구역|지구단위계획구역/

@Injectable()
export class BuildingUseService {
  constructor(
    private readonly reviewSiteService: ReviewSiteService,
    @InjectRepository(LegalDocument)
    private readonly documents: Repository<LegalDocument>,
    @InjectRepository(LegalProvision)
    private readonly provisions: Repository<LegalProvision>,
  ) {}

  /** 대지의 용도지역을 읽고, 기준일에 시행 중인 시행령의 별표로 건물 용도가 적합한지 판정한다. */
  async getBuildingUseReview(
    query: BuildingUseReviewQuery,
  ): Promise<ReviewItem> {
    const {pnu, buildingUse, floorArea, groundFloors, siteArea} = query
    const referenceDate = query.referenceDate ?? seoulToday()
    const {address, zones, unknownZones, plans, siteAreaSqm} =
      await this.reviewSiteService.getReviewSite(pnu, referenceDate)
    const zoneNames = zones.map(({name}) => name)
    const [planning, building, ordinances] = await Promise.all([
      this.getPlanningDecree(zoneNames, referenceDate),
      this.getBuildingDecree(referenceDate),
      this.getOrdinanceAnnexes(address, zoneNames, referenceDate),
    ])
    const {blocking, notices} = findOverlays(plans, zoneNames)
    const area = siteArea ?? siteAreaSqm
    return reviewBuildingUse({
      buildingUse,
      zones,
      unknownZones,
      overlays: blocking,
      overlayNotices: notices,
      referenceDate,
      areaSqm: floorArea ? Number(floorArea) : null,
      siteAreaSqm: area ? Number(area) : null,
      floors: groundFloors ? Number(groundFloors) : null,
      hasPlan: plans.some(
        ({cnflcAt, prposAreaDstrcCodeNm}) =>
          cnflcAt !== '3' && PLAN_AREA.test(prposAreaDstrcCodeNm),
      ),
      planning,
      building,
      ordinances,
    })
  }

  private async getPlanningDecree(
    zones: string[],
    referenceDate: string,
  ): Promise<BuildingUseInput['planning']> {
    const document = await this.findDecree(PLANNING_DECREE, referenceDate)
    if (!document) return null
    const {id: documentId} = document
    const items = await this.provisions.findBy({
      documentId,
      kind: '호',
      path: Like('제71조제1항제%'),
    })
    const refs = readZoneAnnexes(items).filter(({zone}) => zones.includes(zone))
    const annexes = await this.provisions.findBy({
      documentId,
      kind: '별표',
      path: In(refs.map(({annexPath}) => annexPath)),
    })
    const textByPath = new Map(annexes.map(({path, text}) => [path, text]))
    return {
      ...this.toDecreeText(document),
      annexes: refs.map((ref) => ({
        ...ref,
        text: textByPath.get(ref.annexPath) ?? '',
      })),
    }
  }

  private async getBuildingDecree(
    referenceDate: string,
  ): Promise<BuildingUseInput['building']> {
    const document = await this.findDecree(BUILDING_DECREE, referenceDate)
    if (!document) return null
    const annex = await this.provisions.findOneBy({
      documentId: document.id,
      path: '별표 1',
    })
    return annex && {...this.toDecreeText(document), text: annex.text}
  }

  private toDecreeText(document: LegalDocument) {
    const {name, effectiveDate} = document
    return {
      title: name,
      effectiveFrom: effectiveDate,
      sourceUrl: documentSourceUrl(document),
    }
  }

  /** 기준일에 시행 중인 버전. 그 버전의 본문을 아직 받지 못했으면 옛 본문으로 판정하지 않고 null이다. */
  private async findDecree(
    name: string,
    referenceDate: string,
  ): Promise<LegalDocument | null> {
    const versions = await this.documents.findBy({kind: '법령', name})
    const current = versionInForce(versions, referenceDate)
    return current?.contentFetchedAt ? current : null
  }

  /** 관할 도시·군계획 조례에서 그 용도지역의 건축물을 정한 별표. 판정에는 쓰지 않고 확인할 곳으로 보여 준다. */
  private async getOrdinanceAnnexes(
    address: string | null,
    zones: string[],
    referenceDate: string,
  ): Promise<OrdinanceAnnex[]> {
    if (!address) return []
    const versions = await this.documents.findBy({
      kind: '자치법규',
      localGovernment: In(jurisdictionCandidates(address)),
      name: Like('%계획 조례'),
    })
    const current = Object.values(groupBy(versions, 'sourceId')).flatMap(
      (group) => versionInForce(group, referenceDate) ?? [],
    )
    const narrowest = maxBy(
      current,
      ({localGovernment}) => localGovernment?.length,
    )?.localGovernment
    const documents = current.filter(
      ({localGovernment}) => localGovernment === narrowest,
    )
    const annexes = await this.provisions.findBy({
      documentId: In(documents.map(({id}) => id)),
      kind: '별표',
      isDeleted: false,
    })
    return documents.flatMap((document) =>
      zones.flatMap((zone) =>
        annexes
          .filter(
            ({documentId, title}) =>
              documentId === document.id &&
              new RegExp(`${zone}.*건축할수[있없]는건축물`).test(
                normalizeText(title ?? ''),
              ),
          )
          .map(({path, title, text}) => ({
            zone,
            jurisdiction: document.localGovernment!,
            title: document.name,
            article: path,
            annexTitle: title!,
            effectiveFrom: document.effectiveDate,
            sourceUrl: documentSourceUrl(document),
            text,
          })),
      ),
    )
  }
}
