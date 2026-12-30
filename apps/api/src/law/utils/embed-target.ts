import type {CurrentLaw, LawProvision} from '@/law/law-query.service'

/** 청크로 나눌 법 하나. 조문·별표·부칙이 provisions에 함께 있다 */
export interface EmbedTarget extends Pick<
  CurrentLaw,
  'law' | 'version' | 'sourceUrl'
> {
  provisions: LawProvision[]
}
