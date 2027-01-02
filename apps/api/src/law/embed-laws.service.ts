import {toFailureReason} from '@/common/utils/error-reason'
import {seoulToday} from '@/common/utils/seoul-today'
import {AnnexParserService} from '@/law/annex-parser.service'
import type {Law} from '@/law/entities/law.entity'
import {type ChunkSaveResult, LawChunkService} from '@/law/law-chunk.service'
import {LawQueryService} from '@/law/law-query.service'
import type {EmbedTarget} from '@/law/utils/embed-target'
import {chunkProvisions} from '@/law/utils/provision-chunks'
import {WHOLE_LAW_PATH} from '@/law/utils/provision-draft'
import {Injectable, Logger} from '@nestjs/common'
import {BadRequest, NotFound} from 'fejl'
import {difference, sortBy} from 'lodash'
import {In} from 'typeorm'

export interface EmbedScope {
  laws: Pick<Law, 'id' | 'name'>[]
  /** 찾지 못했거나 시행 중인 본문이 없는 법의 이름이나 법령ID */
  missing: string[]
}

export interface EmbedFailure {
  name: string
  reason: string
}

export interface EmbedOptions {
  /** 조각이 없는 글만 파일을 읽고 임베딩한다. 이미 저장한 조각은 고치거나 지우지 않는다 */
  isMissingOnly?: boolean
}

export interface EmbedAllResult {
  failures: EmbedFailure[]
  /** 연달아 실패해 남은 법을 두고 멈췄는지 */
  isStopped: boolean
}

// 연달아 이만큼 실패하면 법이 아니라 Ollama나 DB의 문제로 보고 멈춘다
const MAX_CONSECUTIVE_FAILURES = 5

/**
 * 임베딩할 법을 고르고 하나씩 저장한다. 법마다 조회(findEmbedTargets), 파싱(AnnexParserService.parseAnnexes),
 * 청킹(chunkProvisions), 임베딩과 저장(LawChunkService.save) 순서로 부른다.
 */
@Injectable()
export class EmbedLawsService {
  private readonly logger = new Logger(EmbedLawsService.name)

  constructor(
    private readonly lawQueryService: LawQueryService,
    private readonly annexParserService: AnnexParserService,
    private readonly lawChunkService: LawChunkService,
  ) {}

  /**
   * 오늘 시행 중이고 본문을 저장한 법의 번호와 이름. 조문 글은 읽지 않는다.
   * 다른 법이 인용해 이름만 있는 법, 폐지된 법, 시행 예정만 있는 법은 빠진다.
   */
  async findCurrentLawIdsNames(): Promise<Pick<Law, 'id' | 'name'>[]> {
    const currentLaws = await this.lawQueryService.findCurrentLaws(
      {},
      seoulToday(),
    )
    const ids = currentLaws.map(({law: {id, name}}) => ({id, name}))
    // id는 bigint라 문자열로 온다. 숫자로 바꿔야 2가 10보다 앞에 온다
    return sortBy(ids, ({id}) => Number(id))
  }

  /** 이름을 적은 법. 적은 순서대로 준다. */
  async findByNames(names: string[]): Promise<EmbedScope> {
    const currentLaws = await this.lawQueryService.findCurrentLaws(
      {name: In(names)},
      seoulToday(),
    )
    const laws = currentLaws.map(({law: {id, name}}) => ({id, name}))
    return {
      laws: sortBy(laws, ({name}) => names.indexOf(name)),
      missing: difference(
        names,
        laws.map(({name}) => name),
      ),
    }
  }

  /** 법령ID를 적은 법령을 적은 순서대로 주고, 그 뒤에 저장한 행정규칙과 자치법규를 모두 준다. */
  async findScope(lawIds: readonly string[]): Promise<EmbedScope> {
    const today = seoulToday()
    const [currentLaws, others] = await Promise.all([
      this.lawQueryService.findCurrentLaws(
        {kind: '법령', officialId: In([...lawIds])},
        today,
      ),
      this.lawQueryService.findCurrentLaws(
        {kind: In(['행정규칙', '자치법규'])},
        today,
      ),
    ])
    const laws = currentLaws.map(({law}) => law)
    const sorted = [
      ...sortBy(laws, ({officialId}) => lawIds.indexOf(officialId)),
      ...sortBy(
        others.map(({law}) => law),
        ({id}) => Number(id),
      ),
    ]
    return {
      laws: sorted.map(({id, name}) => ({id, name})),
      missing: difference(
        lawIds,
        laws.map(({officialId}) => officialId),
      ),
    }
  }

  /**
   * 오늘 시행 중인 법령·행정규칙·자치법규를 조문·별표와 함께 하나씩 돌려준다.
   * 전체 본문이 커서 한꺼번에 읽지 않는다.
   */
  async findEmbedTargets({
    lawEntityPkId,
    name,
  }: {
    lawEntityPkId?: string
    name?: string
  }): Promise<EmbedTarget | null> {
    BadRequest.assert(
      lawEntityPkId || name,
      'lawEntityPkId나 name 중 하나는 필요합니다',
    )
    const [current] = await this.lawQueryService.findCurrentLaws(
      {...(lawEntityPkId && {id: lawEntityPkId}), ...(name && {name})},
      seoulToday(),
    )
    if (!current) return null

    const {law, version, sourceUrl} = current
    const provisions = await this.lawQueryService.findProvisions(version.id)
    return {
      law,
      version,
      sourceUrl,
      // '전체'는 연결을 붙이려고 만든 자리라 법 이름만 적혀 있다
      provisions: provisions.filter(({path}) => path !== WHOLE_LAW_PATH),
    }
  }

  /**
   * 개정이 시행돼 일부 조문의 임베딩이 빠진 법을 채운다. 법령 개정 확인이 매일 부른다.
   * 메모리가 적은 운영 서버에서 돌므로 빠진 글의 별표 파일만 읽는다.
   */
  async embedMissing(names?: readonly string[]): Promise<EmbedAllResult> {
    const unembedded = await this.lawChunkService.findUnembeddedLaws()
    const laws = names
      ? unembedded.filter(({name}) => names.includes(name))
      : unembedded
    return this.embedAll(laws, {isMissingOnly: true})
  }

  /**
   * 법을 차례로 저장한다. 하나가 실패해도 이유를 남기고 다음 법으로 넘어간다.
   * 이미 저장한 조각은 건너뛰므로 멈춰도 다시 실행하면 이어서 한다.
   */
  async embedAll(
    laws: Pick<Law, 'id' | 'name'>[],
    options: EmbedOptions = {},
  ): Promise<EmbedAllResult> {
    const failures: EmbedFailure[] = []
    let consecutiveFailureCount = 0
    for (const [index, {id, name}] of laws.entries()) {
      const startedAt = Date.now()
      const label = `[${index + 1}/${laws.length}] ${name}`
      try {
        const result = await this.embedOne(id, name, options)
        const {totalCount, embeddedCount, removedCount, rewordedCount} = result
        const seconds = ((Date.now() - startedAt) / 1000).toFixed(1)
        this.logger.log(
          `${label}: 조각 ${totalCount}개 가운데 ${embeddedCount}개를 임베딩하고 옛 조각 ${removedCount}개를 지웠습니다. 낱말만 고친 조각은 ${rewordedCount}개입니다 (${seconds}초)`,
        )
        consecutiveFailureCount = 0
      } catch (error) {
        const reason = toFailureReason(error)
        this.logger.error(`${label}: 실패 ${reason}`)
        failures.push({name, reason})
        consecutiveFailureCount += 1
      }
      const isStopped = consecutiveFailureCount >= MAX_CONSECUTIVE_FAILURES
      if (isStopped) return {failures, isStopped}
    }
    return {failures, isStopped: false}
  }

  private async embedOne(
    id: string,
    name: string,
    options: EmbedOptions,
  ): Promise<ChunkSaveResult> {
    const {isMissingOnly = false} = options
    const found = await this.findEmbedTargets({
      lawEntityPkId: id,
    })
    NotFound.assert(found, `시행 중인 법을 찾지 못했습니다: ${name}`)
    const target = isMissingOnly ? await this.withoutEmbedded(found) : found
    const annexes = await this.annexParserService.parseAnnexes(target)
    for (const {path, issues} of annexes) {
      const hasIssues = issues.length > 0
      if (hasIssues) this.logger.warn(`${name} ${path}: ${issues.join(', ')}`)
    }
    return this.lawChunkService.save(chunkProvisions(target, annexes))
  }

  private async withoutEmbedded(target: EmbedTarget): Promise<EmbedTarget> {
    const {provisions} = target
    const embedded = new Set(
      await this.lawChunkService.findEmbeddedTextIds(
        provisions.map(({textId}) => textId),
      ),
    )
    return {
      ...target,
      provisions: provisions.filter(({textId}) => !embedded.has(textId)),
    }
  }
}
