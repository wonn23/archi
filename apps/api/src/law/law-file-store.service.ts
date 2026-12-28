import {LawFileService} from '@/law-open-api/law-file.service'
import type {ProvisionFile} from '@/law/entities/provision-text.entity'
import type {ProvisionAttachment} from '@/law/utils/provision-draft'
import {toLawFileUrl} from '@/common/utils/legal-blocks'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {createHash} from 'node:crypto'
import {mkdir, writeFile} from 'node:fs/promises'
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
      await this.write(storagePath, bytes)
      files.push({
        format,
        url: toLawFileUrl(url) ?? url,
        storagePath,
        sha256: createHash('sha256').update(bytes).digest('hex'),
      })
    }
    return files
  }

  private async write(path: string, content: string | Buffer): Promise<void> {
    const root = this.config.get<string>('LAW_FILE_DIR') ?? DEFAULT_DIR
    const target = resolve(root, path)
    await mkdir(dirname(target), {recursive: true})
    await writeFile(target, content)
  }
}
