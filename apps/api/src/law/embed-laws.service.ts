import {seoulToday} from '@/common/utils/seoul-today'
import {type LawProvision, LawQueryService} from '@/law/law-query.service'
import {AnnexParseError} from '@/common/errors/law.error'
import {LawFileStoreService} from '@/law/law-file-store.service'
import {parseAnnexFile} from '@/law/utils/parse-annex-file'
import {type EmbedTarget, needsFileParsing} from '@/law/utils/embed-target'
import {WHOLE_LAW_PATH} from '@/law/utils/provision-draft'
import {Injectable} from '@nestjs/common'

@Injectable()
export class EmbedLawsService {
  constructor(
    private readonly lawQueryService: LawQueryService,
    private readonly fileStore: LawFileStoreService,
  ) {}

  /**
   * 오늘 시행 중인 법령·행정규칙·자치법규를 조문·별표와 함께 하나씩 돌려준다.
   * 전체 본문이 커서 한꺼번에 읽지 않는다.
   */
  async *findEmbedTargets(): AsyncGenerator<EmbedTarget> {
    const laws = await this.lawQueryService.findCurrentLaws({}, seoulToday())
    for (const {law, version, sourceUrl} of laws) {
      const provisions = await this.lawQueryService.findProvisions(version.id)
      yield {
        law,
        version,
        sourceUrl,
        // '전체'는 연결을 붙이려고 만든 자리라 법 이름만 적혀 있다
        provisions: provisions.filter(({path}) => path !== WHOLE_LAW_PATH),
      }
    }
  }

  /**
   * 조문이나 별표의 글. DB에 글이 없는 별표는 보관한 파일에서 뽑는다.
   * 파일이 여럿이면 순서대로 잇고, 하나라도 못 읽으면 일부만 쓰지 않도록 AnnexParseError를 던진다.
   */
  async readProvisionText(provision: LawProvision): Promise<string> {
    const {body, files} = provision
    if (!needsFileParsing(provision)) return body
    const texts: string[] = []
    for (const {format, storagePath} of files) {
      AnnexParseError.assert(storagePath, '보관한 파일이 없습니다')
      const bytes = await this.fileStore.readBytes(storagePath)
      texts.push(await parseAnnexFile(format, bytes))
    }
    return texts.join('\n\n')
  }
}
