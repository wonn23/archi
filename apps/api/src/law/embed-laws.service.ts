import {AnnexParseError} from '@/common/errors/law.error'
import {toFailureReason} from '@/common/utils/error-reason'
import {seoulToday} from '@/common/utils/seoul-today'
import {Law, type LawKind} from '@/law/entities/law.entity'
import type {ProvisionFile} from '@/law/entities/provision-text.entity'
import {LawFileStoreService} from '@/law/law-file-store.service'
import {type LawProvision, LawQueryService} from '@/law/law-query.service'
import type {EmbedTarget} from '@/law/utils/embed-target'
import {parseAnnexFile} from '@/law/utils/parse-annex-file'
import {
  findMissingContent,
  isAnnex,
  type ParsedAnnex,
  toReadingPlans,
} from '@/law/utils/parsed-annex'
import {
  chunkAnnex,
  chunkArticle,
  type ChunkDraft,
} from '@/law/utils/provision-chunks'
import {WHOLE_LAW_PATH} from '@/law/utils/provision-draft'
import {Injectable} from '@nestjs/common'
import {BadRequest} from 'fejl'
import {sortBy} from 'lodash'

@Injectable()
export class EmbedLawsService {
  constructor(
    private readonly lawQueryService: LawQueryService,
    private readonly fileStore: LawFileStoreService,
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
   * findEmbedTargets로 조회한 법의 별표를 모두 파싱한다. 읽지 못한 별표도 이유와 함께 돌려주고 나머지는 계속한다.
   */
  async parseAnnexes(target: EmbedTarget): Promise<ParsedAnnex[]> {
    const {law, provisions} = target
    const parsed: ParsedAnnex[] = []
    for (const annex of provisions.filter(isAnnex)) {
      parsed.push(await this.parseAnnex(law.kind, annex))
    }
    return parsed
  }

  /**
   * 조회한 법의 조문과 parseAnnexes로 읽은 별표를 임베딩할 조각으로 나눈다. 읽지 못한 별표(text가 null)는 빠진다.
   */
  chunkProvisions(target: EmbedTarget, annexes: ParsedAnnex[]): ChunkDraft[] {
    const {law, provisions} = target
    const articles = provisions.filter((provision) => !isAnnex(provision))
    return [
      ...articles.flatMap((article) => chunkArticle(law.name, article)),
      ...annexes.flatMap((annex) => chunkAnnex(law.name, annex)),
    ]
  }

  /**
   * DB 본문은 표가 선 문자로 그려져 있어 파일을 먼저 읽는다. 파일을 제대로 읽지 못하면 본문을 쓰고,
   * 본문도 없으면 읽은 데까지 돌려준다.
   */
  private async parseAnnex(
    kind: LawKind,
    annex: LawProvision,
  ): Promise<ParsedAnnex> {
    const {textId, path, title, body, files} = annex
    const base = {textId, path, title}
    const issues: string[] = []
    let partial: Pick<ParsedAnnex, 'text' | 'source'> = {
      text: null,
      source: null,
    }
    for (const plan of toReadingPlans(kind, files)) {
      const {text, source, failures} = await this.readFiles(plan)
      const missing = text === null ? null : findMissingContent(annex, text)
      const problems = missing === null ? failures : [...failures, missing]
      if (problems.length === 0) return {...base, text, source, issues: []}
      issues.push(...problems)
      if (partial.text === null) partial = {text, source}
    }
    if (body.trim() !== '') return {...base, text: body, source: '본문', issues}
    if (files.length === 0) issues.push('글도 파일도 없습니다')
    return {...base, ...partial, issues}
  }

  // 파일을 순서대로 읽어 잇는다. 읽지 못한 파일은 건너뛰고 이유를 남긴다
  private async readFiles(files: ProvisionFile[]): Promise<{
    text: string | null
    source: string | null
    failures: string[]
  }> {
    const texts: string[] = []
    const formats: string[] = []
    const failures: string[] = []
    for (const {format, storagePath} of files) {
      const text = await this.readFile(format, storagePath).catch(
        (error: unknown) => {
          failures.push(`${format}: ${toFailureReason(error)}`)
          return null
        },
      )
      if (text === null) continue
      texts.push(text)
      formats.push(format)
    }
    if (texts.length === 0) return {text: null, source: null, failures}
    return {text: texts.join('\n\n'), source: formats.join('+'), failures}
  }

  private async readFile(format: string, storagePath: string): Promise<string> {
    AnnexParseError.assert(storagePath, '보관한 파일이 없습니다')
    const bytes = await this.fileStore.readBytes(storagePath)
    return parseAnnexFile(format, bytes)
  }
}
