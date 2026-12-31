import type {ProvisionChunk} from '@/law/entities/provision-chunk.entity'
import type {ChunkDraft} from './provision-chunks'

type SavedChunk = Pick<ProvisionChunk, 'id' | 'textId' | 'seq' | 'content'>

const placeKey = ({textId, seq}: Pick<ChunkDraft, 'textId' | 'seq'>): string =>
  `${textId}|${seq}`

/**
 * 저장한 조각과 새로 나눈 조각을 견준다. 자리(textId·seq)와 글이 모두 같으면 그대로 두고 나머지만 지우고 넣는다.
 */
export const findChunkChanges = <T extends SavedChunk>(
  saved: readonly T[],
  drafts: readonly ChunkDraft[],
): {added: ChunkDraft[]; removed: T[]} => {
  const savedByPlace = new Map(saved.map((chunk) => [placeKey(chunk), chunk]))
  const isSame = (draft: ChunkDraft) =>
    savedByPlace.get(placeKey(draft))?.content === draft.content
  const keptPlaces = new Set(drafts.filter(isSame).map(placeKey))
  return {
    added: drafts.filter((draft) => !keptPlaces.has(placeKey(draft))),
    removed: saved.filter((chunk) => !keptPlaces.has(placeKey(chunk))),
  }
}
