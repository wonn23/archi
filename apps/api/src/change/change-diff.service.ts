import {isAbolished} from '@/common/constants/revision-types'
import {LawVersionProvision} from '@/law/entities/law-version-provision.entity'
import {LawVersion} from '@/law/entities/law-version.entity'
import {WHOLE_LAW_PATH} from '@/law/utils/provision-draft'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {groupBy} from 'lodash'
import {IsNull, Not, type Repository} from 'typeorm'
import {
  adjacentVersions,
  diffVersions,
  type PlaceChange,
  type PlacedText,
  type VersionPair,
} from './utils/version-diff'

export interface VersionDiff extends VersionPair<LawVersion> {
  changes: PlaceChange[]
}

// 부칙은 개정마다 늘어나므로 바뀐 조문으로 보지 않는다
const SUPPLEMENT_PATH = '부칙'

/** 저장된 버전을 시행 순서로 바로 앞 버전과 비교한다. */
@Injectable()
export class ChangeDiffService {
  constructor(
    @InjectRepository(LawVersion)
    private readonly lawVersionRepository: Repository<LawVersion>,
    @InjectRepository(LawVersionProvision)
    private readonly lawVersionProvisionRepository: Repository<LawVersionProvision>,
  ) {}

  /** 본문이 있는 이웃한 두 버전. 앞 버전이 없는 첫 버전은 견줄 것이 없어 빠진다. */
  async findPairs(today: string): Promise<VersionPair<LawVersion>[]> {
    const versions = await this.lawVersionRepository.find({
      relations: {law: true},
      where: {contentSavedAt: Not(IsNull())},
    })
    return adjacentVersions(versions, today)
  }

  async findDiffs(
    pairs: readonly VersionPair<LawVersion>[],
  ): Promise<VersionDiff[]> {
    const versionIds = pairs.flatMap(({previous, next}) => [
      previous.id,
      next.id,
    ])
    const texts = await this.findTexts(versionIds)
    return pairs.map((pair) => {
      const {previous, next} = pair
      const changes = diffVersions(
        texts[previous.id] ?? [],
        texts[next.id] ?? [],
      )
      const hasAbolished = isAbolished(next.revisionType)
      return {
        ...pair,
        // '전체'는 이름이 바뀌어도 달라지므로, 법이 없어졌을 때만 바뀐 것으로 본다
        changes: changes.filter(
          ({path}) =>
            path !== SUPPLEMENT_PATH &&
            (path !== WHOLE_LAW_PATH || hasAbolished),
        ),
      }
    })
  }

  private async findTexts(
    versionIds: string[],
  ): Promise<Record<string, (PlacedText & {lawVersionId: string})[]>> {
    if (versionIds.length === 0) return {}
    const rows = await this.lawVersionProvisionRepository
      .createQueryBuilder('placed')
      .innerJoin('placed.provision', 'provision')
      .innerJoin('placed.text', 'text')
      .select('placed.id', 'id')
      .addSelect('placed.lawVersionId', 'lawVersionId')
      .addSelect('placed.provisionId', 'provisionId')
      .addSelect('placed.textId', 'textId')
      .addSelect('provision.path', 'path')
      .addSelect('text.contentHash', 'contentHash')
      .where('placed.lawVersionId = ANY(:versionIds)', {versionIds})
      .getRawMany<PlacedText & {lawVersionId: string}>()
    return groupBy(rows, 'lawVersionId')
  }
}
