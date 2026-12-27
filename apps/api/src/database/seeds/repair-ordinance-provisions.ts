import {In, MoreThan, type EntityManager} from 'typeorm'
import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {LegalProvision} from '@/legal/document/entities/legal-provision.entity'
import {toContentHash} from '@/legal/document/utils/content-hash'
import {splitJoinedItems} from '@/legal/sync/utils/split-provisions'
import {verifiedAnnexText} from '@/legal/sync/utils/verified-ordinance-annexes'

// 이미 동기화한 시행본은 다시 수집되지 않는다. 원본 응답과 기존 조문 ID를 보존하고 분리 결과만 보충한다.
export const repairOrdinanceProvisions = async (manager: EntityManager) => {
  const docs = await manager.find(LegalDocument, {
    where: {kind: '자치법규', serialNo: In(['2110201', '2120867', '2168563'])},
    select: {id: true, serialNo: true},
    order: {id: 'ASC'},
    lock: {mode: 'pessimistic_write'},
  })
  const repo = manager.getRepository(LegalProvision)
  for (const {id: documentId, serialNo} of docs) {
    if (serialNo !== '2168563') {
      for (const {id, path, files} of await repo.findBy({
        documentId,
        kind: '별표',
        text: '',
      })) {
        const text = verifiedAnnexText(serialNo, path, files ?? [])
        if (text)
          await repo.update(
            {id, text: ''},
            {text, contentHash: toContentHash(text), isFileVerified: true},
          )
      }
      continue
    }
    const item = await repo.findOneBy({
      documentId,
      path: '제54조제1항제19호',
      kind: '호',
    })
    const path = '제54조제1항제20호'
    if (!item || item.isDeleted || (await repo.existsBy({documentId, path})))
      continue
    const {id, text, parentId, sortOrder} = item
    const [first, second] = splitJoinedItems(text)
    if (!first || !second || !parentId) continue
    await repo.increment(
      {documentId, sortOrder: MoreThan(sortOrder)},
      'sortOrder',
      1,
    )
    await repo.update(id, {text: first, contentHash: toContentHash(first)})
    await repo.insert({
      documentId,
      parentId,
      kind: '호',
      path,
      sortOrder: sortOrder + 1,
      title: null,
      text: second,
      contentHash: toContentHash(second),
      isDeleted: false,
      files: null,
    })
  }
}
