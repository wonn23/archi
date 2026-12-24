import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {LegalProvision} from '@/legal/document/entities/legal-provision.entity'
import {descendantsOf} from '@/legal/document/utils/descendants'
import type {RegulationLimitMetric} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {groupBy} from 'lodash'
import {Repository} from 'typeorm'
import {RegulationLimitRule} from './entities/regulation-limit-rule.entity'
import {matchProvision, type ProvisionSource} from './utils/match-provision'

/** 조문에 연결하지 못한 규칙 */
export interface UnlinkedRule {
  jurisdiction: string
  metric: RegulationLimitMetric
  sourceArticle: string
  reason: string
}

export interface LinkResult {
  ruleCount: number
  /** 이번 실행으로 연결이 바뀐 규칙 수. 다시 실행하면 0이다 */
  changedCount: number
  unlinked: UnlinkedRule[]
}

@Injectable()
export class RegulationLimitLinkService {
  constructor(
    @InjectRepository(RegulationLimitRule)
    private readonly rules: Repository<RegulationLimitRule>,
    @InjectRepository(LegalProvision)
    private readonly provisions: Repository<LegalProvision>,
    @InjectRepository(LegalDocument)
    private readonly documents: Repository<LegalDocument>,
  ) {}

  async linkAll(): Promise<LinkResult> {
    const rules = await this.rules.find({order: {id: 'ASC'}})
    const unlinked: UnlinkedRule[] = []
    const changed: {id: string; provisionId: string | null}[] = []
    // 같은 버전을 근거로 쓰는 규칙끼리 모아 조문을 한 번만 읽는다
    const groups = groupBy(
      rules,
      ({authorityLevel, sourceTitle, officialId, effectiveFrom}) =>
        [authorityLevel, sourceTitle, officialId, effectiveFrom].join('|'),
    )
    for (const group of Object.values(groups)) {
      const source = await this.findSource(group[0]!)
      for (const rule of group) {
        const {id, jurisdiction, metric, sourceArticle} = rule
        const {provisionId, reason} = matchProvision(rule, source)
        if (reason !== null) {
          unlinked.push({jurisdiction, metric, sourceArticle, reason})
        }
        if (provisionId !== rule.provisionId) changed.push({id, provisionId})
      }
    }
    await this.saveLinks(changed)
    return {ruleCount: rules.length, changedCount: changed.length, unlinked}
  }

  // 조례는 일련번호로, 시행령은 법령명과 시행일로 버전을 찾는다. 시행일이 맞는지는 matchProvision이 본다
  private async findSource(
    rule: RegulationLimitRule,
  ): Promise<ProvisionSource | null> {
    const {authorityLevel, officialId, sourceTitle, effectiveFrom} = rule
    if (authorityLevel === '조례') {
      const version = officialId
        ? await this.documents.findOneBy({
            kind: '자치법규',
            serialNo: officialId,
          })
        : null
      return version && this.toSource(version)
    }
    const version = await this.documents.findOneBy({
      kind: '법령',
      name: sourceTitle,
      effectiveDate: effectiveFrom,
    })
    return version && this.toSource(version)
  }

  private async toSource(document: LegalDocument): Promise<ProvisionSource> {
    const {id: documentId, effectiveDate, contentFetchedAt} = document
    const rows = await this.provisions.find({
      select: {id: true, path: true, text: true, parentId: true},
      where: {documentId},
      order: {sortOrder: 'ASC'},
    })
    const childrenByParentId = new Map(
      Object.entries(groupBy(rows, 'parentId')),
    )
    return {
      effectiveDate,
      hasContent: contentFetchedAt !== null,
      provisions: new Map(
        rows.map(({id, path, text}) => {
          const descendants = descendantsOf(id, childrenByParentId)
          const fullText = [text, ...descendants.map((row) => row.text)]
          return [path, {id, text, fullText: fullText.join('\n')}]
        }),
      ),
    }
  }

  // 규칙이 수천 건이라 한 건씩 고치지 않고 쿼리 하나로 고친다
  private async saveLinks(
    links: {id: string; provisionId: string | null}[],
  ): Promise<void> {
    if (links.length === 0) return
    await this.rules.query(
      `UPDATE "regulation_limit_rule" AS rule
       SET "provisionId" = link."provisionId"
       FROM unnest($1::bigint[], $2::bigint[]) AS link("id", "provisionId")
       WHERE rule."id" = link."id"`,
      [links.map(({id}) => id), links.map(({provisionId}) => provisionId)],
    )
  }
}
