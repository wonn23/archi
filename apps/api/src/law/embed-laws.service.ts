import {seoulToday} from '@/common/utils/seoul-today'
import type {Law} from '@/law/entities/law.entity'
import {LawQueryService} from '@/law/law-query.service'
import type {EmbedTarget} from '@/law/utils/embed-target'
import {WHOLE_LAW_PATH} from '@/law/utils/provision-draft'
import {Injectable} from '@nestjs/common'
import {BadRequest} from 'fejl'
import {sortBy} from 'lodash'

/**
 * 임베딩할 법을 고르고 조문과 별표를 조회한다. 그다음은 AnnexParserService.parseAnnexes(파싱),
 * chunkProvisions(청킹), EmbeddingService.embedTexts(임베딩) 순서로 부른다.
 */
@Injectable()
export class EmbedLawsService {
  constructor(private readonly lawQueryService: LawQueryService) {}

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
}
