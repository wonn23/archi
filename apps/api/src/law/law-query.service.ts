import {isAbolished} from '@/common/constants/revision-types'
import {LawVersionProvision} from '@/law/entities/law-version-provision.entity'
import {LawVersion} from '@/law/entities/law-version.entity'
import {Law} from '@/law/entities/law.entity'
import type {
  ProvisionFile,
  ProvisionItem,
} from '@/law/entities/provision-text.entity'
import {currentVersions} from '@/law/utils/current-version'
import {lawVersionUrl} from '@/law/utils/law-version-url'
import {withoutPassedVersions} from '@/law/utils/passed-versions'
import {DELETED_HASH} from '@/law/utils/provision-draft'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {groupBy, sortBy} from 'lodash'
import {type FindOptionsWhere, In, type Repository} from 'typeorm'

/** 기준일에 시행 중인 법과 그 앞뒤 버전 */
export interface CurrentLaw {
  law: Law
  version: LawVersion
  sourceUrl: string
  /** 기준일 뒤에 시행될 버전. 시행일이 빠른 것부터 */
  upcoming: LawVersion[]
  /** 시행 중인 버전보다 나중에 공포됐지만 먼저 시행된 버전. 없으면 null */
  overtaken: LawVersion | null
}

export interface LawProvision {
  /** 글의 번호(provision_text.id). 글이 같으면 버전이 달라도 같다 */
  textId: string
  path: string
  title: string
  body: string
  items: ProvisionItem[]
  files: ProvisionFile[]
}

/** 새 법규 DB에 저장한 법의 본문을 기준일에 맞춰 읽는다. 법제처는 부르지 않는다. */
@Injectable()
export class LawQueryService {
  constructor(
    @InjectRepository(Law)
    private readonly lawRepository: Repository<Law>,
    @InjectRepository(LawVersion)
    private readonly lawVersionRepository: Repository<LawVersion>,
    @InjectRepository(LawVersionProvision)
    private readonly lawVersionProvisionRepository: Repository<LawVersionProvision>,
  ) {}

  /** 조건에 맞는 법 가운데 기준일에 시행 중인 것. 폐지됐거나 본문을 저장하지 않은 버전이 시행 중이면 빠진다. */
  async findCurrentLaws(
    where: FindOptionsWhere<Law>,
    referenceDate: string,
  ): Promise<CurrentLaw[]> {
    const laws = await this.lawRepository.findBy(where)
    if (laws.length === 0) return []
    const versions = await this.lawVersionRepository.find({
      relations: {law: true},
      where: {lawId: In(laws.map(({id}) => id))},
    })
    const current = currentVersions(versions, referenceDate)
    const versionsByLaw = groupBy(versions, 'lawId')
    return laws.flatMap((law) => {
      const version = current.get(law.id)
      if (!version) return []
      const {contentSavedAt, revisionType, promulgatedDate} = version
      if (contentSavedAt === null || isAbolished(revisionType)) return []
      const others = withoutPassedVersions(
        law,
        versionsByLaw[law.id] ?? [],
        referenceDate,
      )
      const overtaken = others.find(
        (other) =>
          other.effectiveDate <= referenceDate &&
          other.promulgatedDate > promulgatedDate,
      )
      return {
        law,
        version,
        sourceUrl: lawVersionUrl(law.kind, version),
        upcoming: sortBy(
          others.filter(({effectiveDate}) => effectiveDate > referenceDate),
          'effectiveDate',
        ),
        overtaken: overtaken ?? null,
      }
    })
  }

  /** 한 버전의 조와 별표. paths를 주면 그 자리만 읽는다. 삭제된 자리는 뺀다. */
  async findProvisions(
    lawVersionId: string,
    paths?: readonly string[],
  ): Promise<LawProvision[]> {
    const rows = await this.lawVersionProvisionRepository.find({
      relations: {provision: true, text: true},
      where: {
        lawVersionId,
        ...(paths && {provision: {path: In([...paths])}}),
      },
      order: {id: 'ASC'},
    })
    return rows
      .filter(({text}) => text.contentHash !== DELETED_HASH)
      .map(({provision, text, textId}) => {
        const {title, body, items, files} = text
        return {textId, path: provision.path, title, body, items, files}
      })
  }
}
