import type {CurrentLaw, LawProvision} from '@/law/law-query.service'

/** 청크로 나눌 법 하나. 조문·별표·부칙이 provisions에 함께 있다 */
export interface EmbedTarget extends Pick<
  CurrentLaw,
  'law' | 'version' | 'sourceUrl'
> {
  provisions: LawProvision[]
}

/** 글이 없고 파일만 있어 파일에서 글을 뽑아야 하는 별표 */
export const needsFileParsing = (provision: LawProvision): boolean => {
  const {body, files} = provision
  const hasText = body.trim() !== ''
  const hasFile = files.length > 0
  return !hasText && hasFile
}
