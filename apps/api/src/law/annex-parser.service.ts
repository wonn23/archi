import {AnnexParseError} from '@/common/errors/law.error'
import {isSameAnnexNumber} from '@/common/utils/annex-number'
import {toFailureReason} from '@/common/utils/error-reason'
import type {LawKind} from '@/law/entities/law.entity'
import type {ProvisionFile} from '@/law/entities/provision-text.entity'
import type {EmbedTarget} from '@/law/utils/embed-target'
import {parseAnnexFile} from '@/law/utils/parse-annex-file'
import {readArchive} from '@/law/utils/read-archive'
import {
  findMissingContent,
  isAnnex,
  isReadFromFile,
  type ParsedAnnex,
  toReadingPlans,
} from '@/law/utils/parsed-annex'
import {DELETED_HASH, type ProvisionContent} from '@/law/utils/provision-draft'
import {
  findSkippedNumbers,
  pickAnnexText,
  readAnnexPath,
  splitBundledContent,
  toSectionContent,
} from '@/law/utils/split-bundled-annex'
import {Injectable, Logger} from '@nestjs/common'
import {sortBy, uniq} from 'lodash'
import {dirname, extname} from 'node:path'
import {LawFileStoreService} from './law-file-store.service'
import type {LawProvision} from './law-query.service'

/** 파싱: 보관한 별표 파일(HWPX·HWP·PDF)을 읽어 글로 바꾼다. */
@Injectable()
export class AnnexParserService {
  private readonly logger = new Logger(AnnexParserService.name)

  constructor(private readonly fileStore: LawFileStoreService) {}

  /** 저장할 조례의 별표 가운데 여러 별표를 묶은 파일을 별표마다 나눈다. 나머지는 그대로 돌려준다. */
  async splitBundles(
    contents: ProvisionContent[],
  ): Promise<ProvisionContent[]> {
    const results: ProvisionContent[] = []
    for (const [index, content] of contents.entries()) {
      const others = [...results, ...contents.slice(index + 1)]
      const paths = others.map(({path}) => path)
      results.push(...(await this.splitBundle(content, paths)))
    }
    return results
  }

  /** 별표 하나가 묶음 파일이면 나눈다. 아니거나 파일을 읽지 못하면 받은 것을 그대로 담아 돌려준다. */
  async splitBundle(
    content: ProvisionContent,
    otherPaths: readonly string[],
  ): Promise<ProvisionContent[]> {
    const {path, body, files, contentHash} = content
    const [file] = files
    const isFileOnly = body === '' && contentHash !== DELETED_HASH
    if (!isAnnex(content) || !isFileOnly || !file || files.length > 1) {
      return [content]
    }
    const {format, storagePath} = file
    const isArchive = format.toUpperCase() === 'ZIP'
    const reading = isArchive
      ? this.splitArchive(file, otherPaths)
      : this.readFile(format, storagePath).then((text) =>
          splitBundledContent(content, text, otherPaths),
        )
    const sections = await reading.catch((error: unknown) => {
      this.logger.warn(
        `${storagePath}: 읽지 못해 묶음 파일인지 확인하지 못했습니다. ${toFailureReason(error)}`,
      )
      return [content]
    })
    const skipped = findSkippedNumbers([
      ...sections.map((section) => section.path),
    ]).filter((number) => !otherPaths.includes(`별표 ${number}`))
    if (skipped.length > 0) {
      this.logger.warn(
        `${storagePath}(${path}): 묶음 파일에서 별표 ${skipped.join(', ')}의 제목을 찾지 못했습니다. 원본을 확인하세요`,
      )
    }
    return sections
  }

  /**
   * 별표마다의 파일을 압축해 올린 ZIP을 푼다. 푼 파일은 ZIP 옆에 별표마다 보관하고, 주소는 ZIP의 것을 쓴다.
   * 번호를 알 수 없는 파일이 하나라도 있으면 빠뜨린 채 저장하지 않도록 실패시킨다.
   */
  private async splitArchive(
    file: ProvisionFile,
    otherPaths: readonly string[],
  ): Promise<ProvisionContent[]> {
    const {storagePath, url} = file
    const annexes: {
      path: string
      format: string
      bytes: Buffer
      text: string
    }[] = []
    for (const {name, bytes} of readArchive(
      await this.fileStore.readBytes(storagePath),
    )) {
      const format = extname(name).slice(1).toUpperCase()
      const text = await parseAnnexFile(format, bytes)
      const path = readAnnexPath(text)
      AnnexParseError.assert(path, `별표 번호를 읽지 못했습니다: ${name}`)
      annexes.push({path, format, bytes, text})
    }
    const paths = annexes.map(({path}) => path)
    AnnexParseError.assert(
      paths.length > 0 && uniq(paths).length === paths.length,
      'ZIP에 별표가 없거나 번호가 같은 별표가 있습니다',
    )
    const sorted = sortBy(annexes, ({path}) => {
      const [no = 0, branch = 0] = (path.match(/\d+/g) ?? []).map(Number)
      return no * 1000 + branch
    })
    const contents: ProvisionContent[] = []
    for (const {path, format, bytes, text} of sorted) {
      const hasOwnFile = otherPaths.some((other) =>
        isSameAnnexNumber(other, path),
      )
      if (hasOwnFile) continue
      const saved = await this.fileStore.saveFile(
        `${dirname(storagePath)}/${path}-1.${format.toLowerCase()}`,
        bytes,
        {format, url},
      )
      contents.push(toSectionContent({path, text}, [saved]))
    }
    AnnexParseError.assert(contents.length > 0, '나눌 별표가 없습니다')
    return contents
  }

  /**
   * findEmbedTargets로 조회한 법의 별표를 모두 파싱한다. 읽지 못한 별표도 이유와 함께 돌려주고 나머지는 계속한다.
   */
  async parseAnnexes(target: EmbedTarget): Promise<ParsedAnnex[]> {
    const {law, provisions} = target
    const parsed: ParsedAnnex[] = []
    for (const annex of provisions.filter(isReadFromFile)) {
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
      const {text: fileText, source, failures} = await this.readFiles(plan)
      // 조례의 묶음 파일에서는 이 별표의 글만 읽는다
      const isPicking = kind === '자치법규' && fileText !== null
      const text = isPicking ? pickAnnexText(fileText, path, body) : fileText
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
