import type {LegalChangedArticle} from '@archi/types'
import type {VersionChange} from './version-diff'

// '제52조제1항제3호가목' → '제52조제1항제3호' → '제52조제1항' → '제52조'
const LAST_SEGMENT = /(?:[가-힣]목|제\d+호(?:의\d+)?|제\d+항)$/

const parentOf = (path: string): string | null =>
  LAST_SEGMENT.test(path) ? path.replace(LAST_SEGMENT, '') : null

/** 통째로 추가되거나 삭제된 조문은 맨 위 조문 하나로 적는다. */
export const toTopArticles = (
  changes: readonly Pick<VersionChange, 'path' | 'kind'>[],
): LegalChangedArticle[] => {
  const kindByPath = new Map(changes.map(({path, kind}) => [path, kind]))
  return changes
    .filter(({path, kind}) => {
      const parent = parentOf(path)
      return kind === '수정' || !parent || kindByPath.get(parent) !== kind
    })
    .map(({path, kind}) => ({article: path, kind}))
}
