import {AnnexParseError} from '@/common/errors/law.error'
import {toFailureReason} from '@/common/utils/error-reason'
import type {LawKind} from '@/law/entities/law.entity'
import type {ProvisionFile} from '@/law/entities/provision-text.entity'
import type {EmbedTarget} from '@/law/utils/embed-target'
import {parseAnnexFile} from '@/law/utils/parse-annex-file'
import {
  findMissingContent,
  isAnnex,
  type ParsedAnnex,
  toReadingPlans,
} from '@/law/utils/parsed-annex'
import {Injectable} from '@nestjs/common'
import {LawFileStoreService} from './law-file-store.service'
import type {LawProvision} from './law-query.service'

/** 파싱: 보관한 별표 파일(HWPX·HWP·PDF)을 읽어 글로 바꾼다. */
@Injectable()
export class AnnexParserService {
  constructor(private readonly fileStore: LawFileStoreService) {}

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
