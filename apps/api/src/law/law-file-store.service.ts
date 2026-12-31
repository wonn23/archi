import {LawFileService} from '@/law-open-api/law-file.service'
import type {ProvisionFile} from '@/law/entities/provision-text.entity'
import type {ProvisionAttachment} from '@/law/utils/provision-draft'
import {toLawFileUrl} from '@/common/utils/legal-blocks'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {createHash} from 'node:crypto'
import {mkdir, readFile, rename, writeFile} from 'node:fs/promises'
import {dirname, resolve} from 'node:path'

// 빌드한 뒤의 위치(dist/law)에서도 apps/api/storage를 가리킨다
const DEFAULT_DIR = resolve(__dirname, '..', '..', 'storage')

/**
 * 법제처 원본 응답과 별표 파일을 api가 도는 서버의 폴더에 보관한다. DB에는 폴더 안의 경로만 남긴다.
 * 기본 폴더(storage)는 배포가 지우지 않는다(deploy.sh의 --exclude). LAW_FILE_DIR로 다른 폴더를 쓰려면
 * 배포가 지우지 않도록 앱 폴더 밖을 적는다.
 */
@Injectable()
export class LawFileStoreService {
  constructor(
    private readonly lawFileService: LawFileService,
    private readonly config: ConfigService,
  ) {}

  async saveRaw(folder: string, rawResponse: object): Promise<void> {
    await this.write(`${folder}/원본.json`, JSON.stringify(rawResponse))
  }

  // 받은 순서대로 "별표 1-1.PDF", "별표 1-2.HWP"로 둔다
  async saveAttachments(
    folder: string,
    path: string,
    attachments: ProvisionAttachment[],
  ): Promise<ProvisionFile[]> {
    const files: ProvisionFile[] = []
    for (const {url} of attachments) {
      const {bytes, format} = await this.lawFileService.download(url)
      const storagePath = `${folder}/${path}-${files.length + 1}.${format.toLowerCase()}`
      const source = {format, url: toLawFileUrl(url) ?? url}
      files.push(await this.saveFile(storagePath, bytes, source))
    }
    return files
  }

  async saveFile(
    storagePath: string,
    bytes: Buffer,
    source: Pick<ProvisionFile, 'format' | 'url'>,
  ): Promise<ProvisionFile> {
    await this.write(storagePath, bytes)
    const {format, url} = source
    const sha256 = createHash('sha256').update(bytes).digest('hex')
    return {format, url, storagePath, sha256}
  }

  async readBytes(path: string): Promise<Buffer> {
    return readFile(this.toFullPath(path))
  }

  /** 없는 파일이면 null */
  async readTextFile(path: string): Promise<string | null> {
    return readFile(this.toFullPath(path), 'utf8').catch(
      (error: NodeJS.ErrnoException) => {
        if (error.code === 'ENOENT') return null
        throw error
      },
    )
  }

  /** 쓰는 중에 멈춰도 옛 파일이 남도록 새 파일을 다 쓴 뒤에 바꾼다. */
  async replaceText(path: string, content: string): Promise<void> {
    const temporary = `${path}.tmp`
    await this.write(temporary, content)
    await rename(this.toFullPath(temporary), this.toFullPath(path))
  }

  private toFullPath(path: string): string {
    return resolve(this.config.get<string>('LAW_FILE_DIR') ?? DEFAULT_DIR, path)
  }

  private async write(path: string, content: string | Buffer): Promise<void> {
    const target = this.toFullPath(path)
    await mkdir(dirname(target), {recursive: true})
    await writeFile(target, content)
  }
}
