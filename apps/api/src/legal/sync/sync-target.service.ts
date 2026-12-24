import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {LEGAL_PROVISION_LAWS} from '@/legal/sync/utils/legal-provision-laws'
import {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {uniq} from 'lodash'
import {In, IsNull, Not, Repository} from 'typeorm'

/** 새 버전이 있는지 확인할 법령이나 조례 하나 */
export interface SyncTarget {
  /** 새조례는 규칙만 있고 본문을 아직 저장하지 않은 조례다 */
  kind: '법령' | '저장된조례' | '새조례'
  /** 법령은 법령명, 저장된조례는 자치법규ID, 새조례는 자치법규일련번호 */
  key: string
  /** 실패를 알릴 때 쓰는 이름 */
  label: string
}

/** 수집할 법령과 조례를 정한다. 조례는 건폐율·용적률 규칙이 근거로 쓰는 것이다. */
@Injectable()
export class SyncTargetService {
  constructor(
    @InjectRepository(RegulationLimitRule)
    private readonly rules: Repository<RegulationLimitRule>,
    @InjectRepository(LegalDocument)
    private readonly documents: Repository<LegalDocument>,
  ) {}

  /** 규칙이 근거로 쓰는 조례 버전의 자치법규일련번호 */
  async findOrdinanceSerialNos(): Promise<string[]> {
    const rules = await this.findOrdinanceRules()
    return uniq(rules.map(({officialId}) => officialId!))
  }

  /** 새 버전을 확인할 대상. 조례는 이름이 아니라 자치법규ID로 구분한다 */
  async findTargets(): Promise<SyncTarget[]> {
    const rules = await this.findOrdinanceRules()
    const jurisdictionBySerialNo = new Map(
      rules.map(({officialId, jurisdiction}) => [officialId!, jurisdiction]),
    )
    const serialNos = [...jurisdictionBySerialNo.keys()]
    const saved = await this.documents.find({
      where: {
        kind: '자치법규',
        serialNo: In(serialNos),
        contentFetchedAt: Not(IsNull()),
      },
      order: {id: 'ASC'},
    })
    const savedSerialNos = new Set(saved.map(({serialNo}) => serialNo))
    const bySourceId = new Map(saved.map((item) => [item.sourceId, item]))
    return [
      ...LEGAL_PROVISION_LAWS.map((name): SyncTarget => ({
        kind: '법령',
        key: name,
        label: name,
      })),
      ...[...bySourceId.values()].map(
        ({sourceId, name, localGovernment}): SyncTarget => ({
          kind: '저장된조례',
          key: sourceId,
          label: `${name}(${localGovernment})`,
        }),
      ),
      ...serialNos
        .filter((serialNo) => !savedSerialNos.has(serialNo))
        .map((serialNo): SyncTarget => ({
          kind: '새조례',
          key: serialNo,
          label: `${jurisdictionBySerialNo.get(serialNo)} 조례(일련번호 ${serialNo})`,
        })),
    ]
  }

  private findOrdinanceRules(): Promise<RegulationLimitRule[]> {
    return this.rules.find({
      select: {id: true, officialId: true, jurisdiction: true},
      where: {authorityLevel: '조례', officialId: Not(IsNull())},
      order: {id: 'ASC'},
    })
  }
}
