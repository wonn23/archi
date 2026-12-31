/**
 * 번호를 읽지 못해 한 자리로 합쳤거나, 파일 하나에 여러 별표가 묶여 한 자리에 저장한 조례 별표를 나눠 다시 저장한다.
 * 법제처를 부르지 않고 보관한 원본 응답과 파일을 쓴다.
 * 합쳐진 별표를 가리키던 규칙은 발췌한 원문이 든 별표로 옮긴다. 원문으로 정할 수 없으면 규칙의 항목 이름에 적힌 별표 번호를 쓴다. 하나라도 정할 수 없으면 아무것도 바꾸지 않는다.
 * 개정 확인(check:law-changes)과 함께 돌지 않게 같은 잠금을 잡는다. 합쳐진 별표 때문에 적힌 '대기' 기록이 있었으면 저장한 뒤 다시 찾는다.
 * --apply를 적지 않으면 저장하지 않고 결과만 보여 준다. 저장하기 전에 DB를 백업한다.
 * 실행: pnpm --filter @archi/api split:annexes '대구광역시 건축 조례' '당진시 주차장 조례' [--apply]
 */
import {ChangeModule} from '@/change/change.module'
import {CHECK_LOCK_KEY} from '@/change/change-job.service'
import {ChangeRecorderService} from '@/change/change-recorder.service'
import {
  ChangeCheck,
  ChangeCheckStatus,
} from '@/change/entities/change-check.entity'
import {runCommand} from '@/common/run-command'
import {isSameAnnexNumber} from '@/common/utils/annex-number'
import {seoulToday} from '@/common/utils/seoul-today'
import {DatabaseModule} from '@/database/database.module'
import {toOrdinanceBody} from '@/law-open-api/utils/ordinance-document'
import {LawVersionProvision} from '@/law/entities/law-version-provision.entity'
import {LawVersion} from '@/law/entities/law-version.entity'
import {Law} from '@/law/entities/law.entity'
import {ProvisionChunk} from '@/law/entities/provision-chunk.entity'
import {ProvisionLink} from '@/law/entities/provision-link.entity'
import {ProvisionText} from '@/law/entities/provision-text.entity'
import {Provision} from '@/law/entities/provision.entity'
import {AnnexParserService} from '@/law/annex-parser.service'
import {LawFileStoreService} from '@/law/law-file-store.service'
import {toOrdinanceProvisions} from '@/law/utils/ordinance-provisions'
import {parseAnnexFile} from '@/law/utils/parse-annex-file'
import {isAnnex} from '@/law/utils/parsed-annex'
import {
  DELETED_HASH,
  type ProvisionContent,
  toProvisionContent,
} from '@/law/utils/provision-draft'
import {RuleReviewBasis} from '@/rule/entities/rule-review-basis.entity'
import {RuleSetBasis} from '@/rule/entities/rule-set-basis.entity'
import {Rule} from '@/rule/entities/rule.entity'
import {Logger} from '@nestjs/common'
import {MakeErrorClass} from 'fejl'
import {partition, uniq, uniqBy} from 'lodash'
import {DataSource, type EntityManager, In, IsNull, Not} from 'typeorm'

class SplitError extends MakeErrorClass('별표를 나누지 못했습니다') {}

/** 미리보기에서 모두 되돌리려고 던진다 */
class PreviewRollback extends Error {}

interface SplitAnnex {
  content: ProvisionContent
  provisionId: string
  textId: string
}

interface VersionSplit {
  merged: LawVersionProvision
  annexes: SplitAnnex[]
  /** 합쳐진 자리를 원인으로 적은 개정 확인 기록. DB에서 빼 두었다 */
  checks: ChangeCheck[]
}

const logger = new Logger('SplitAnnexes')

const toLetters = (text: string): string =>
  text.replace(/<[^>]*>/g, '').replace(/[^가-힣A-Za-z0-9]/g, '')

const findRows = (
  manager: EntityManager,
  lawVersionId: string,
): Promise<LawVersionProvision[]> =>
  manager.find(LawVersionProvision, {
    relations: {provision: true, text: true},
    where: {lawVersionId},
    order: {id: 'ASC'},
  })

const saveAnnex = async (
  manager: EntityManager,
  lawId: string,
  content: ProvisionContent,
): Promise<SplitAnnex> => {
  const {path, ...text} = content
  await manager
    .createQueryBuilder()
    .insert()
    .into(Provision)
    .values({lawId, path})
    .orIgnore()
    .execute()
  const {id: provisionId} = await manager.findOneByOrFail(Provision, {
    lawId,
    path,
  })
  await manager
    .createQueryBuilder()
    .insert()
    .into(ProvisionText)
    .values({...text, provisionId})
    .orIgnore()
    .execute()
  const {contentHash} = text
  const {id: textId} = await manager.findOneByOrFail(ProvisionText, {
    provisionId,
    contentHash,
  })
  return {content, provisionId, textId}
}

// 시행본 하나에서 합쳐진 별표 자리를 나눈 별표들로 바꾼다. 다른 자리의 글은 그대로 쓴다
const splitVersion = async (
  manager: EntityManager,
  fileStore: LawFileStoreService,
  law: Law,
  version: LawVersion,
): Promise<VersionSplit | null> => {
  const {serialNo, effectiveDate} = version
  const folder = `${law.kind}/${law.officialId}/${serialNo}/${effectiveDate.replaceAll('-', '')}`
  const raw = await fileStore.readTextFile(`${folder}/원본.json`)
  SplitError.assert(raw, `보관한 원본 응답이 없습니다: ${folder}`)
  const drafts = toOrdinanceProvisions(toOrdinanceBody(JSON.parse(raw)))
  const rows = await findRows(manager, version.id)
  const fileCounts = new Map(
    drafts.map(({path, attachments}) => [path, attachments.length]),
  )
  const mergedRows = rows.filter(({provision, text}) => {
    // 삭제된 별표는 파일이 없다. 개정 확인이 앞 버전에서 없어진 자리에 이어 둔 것이거나 묶음 파일에 삭제로 적힌 것이다
    const isDeleted = text.contentHash === DELETED_HASH
    // 묶음 파일에서 나눈 별표는 원본 응답에 없는 자리다
    const isFromBundle = text.body !== '' && !fileCounts.has(provision.path)
    const isSameCount = fileCounts.get(provision.path) === text.files.length
    return isAnnex(provision) && !isDeleted && !isFromBundle && !isSameCount
  })
  if (mergedRows.length === 0) return null
  const [merged] = mergedRows
  SplitError.assert(
    merged && mergedRows.length === 1,
    `합쳐진 자리가 여럿입니다: ${law.name}`,
  )
  const savedPaths = new Set(rows.map(({provision}) => provision.path))
  const newDrafts = drafts.filter(
    ({path}) => path === merged.provision.path || !savedPaths.has(path),
  )
  // 합칠 때 붙은 순서대로 이었으므로 같은 순서로 나눈다
  const {files} = merged.text
  const fileCount = newDrafts.reduce(
    (sum, {attachments}) => sum + attachments.length,
    0,
  )
  SplitError.assert(
    fileCount === files.length,
    `파일 수가 맞지 않습니다: ${law.name} ${merged.provision.path}`,
  )
  let start = 0
  const annexes: SplitAnnex[] = []
  for (const draft of newDrafts) {
    const end = start + draft.attachments.length
    const content = toProvisionContent(draft, files.slice(start, end))
    annexes.push(await saveAnnex(manager, law.id, content))
    start = end
  }
  const checks = await replaceRows(manager, rows, merged, annexes)
  return {merged, annexes, checks}
}

// 시행본 하나에서 묶음 파일로 저장한 별표를 하나씩 나눈다. 나누면 연결의 번호가 바뀌므로 매번 다시 읽는다
const splitBundles = async (
  manager: EntityManager,
  annexParser: AnnexParserService,
  law: Law,
  version: LawVersion,
): Promise<VersionSplit[]> => {
  const splits: VersionSplit[] = []
  const checkedIds = new Set<string>()
  for (;;) {
    const rows = await findRows(manager, version.id)
    const merged = rows.find(
      ({provision, text}) =>
        isAnnex(provision) && text.body === '' && !checkedIds.has(text.id),
    )
    if (!merged) return splits
    checkedIds.add(merged.textId)
    const {provision, text} = merged
    const {title, body, items, files, contentHash} = text
    const content = {
      path: provision.path,
      title,
      body,
      items,
      files,
      contentHash,
    }
    const otherPaths = rows
      .filter((row) => row !== merged)
      .map((row) => row.provision.path)
    const contents = await annexParser.splitBundle(content, otherPaths)
    const isBundle = contents[0] !== content
    if (!isBundle) continue
    const annexes: SplitAnnex[] = []
    for (const item of contents) {
      annexes.push(await saveAnnex(manager, law.id, item))
    }
    const checks = await replaceRows(manager, rows, merged, annexes)
    splits.push({merged, annexes, checks})
  }
}

/**
 * 합쳐진 자리부터 끝까지의 연결을 다시 넣는다. 조문을 저장한 순서로 읽으므로 나눈 별표가 끝으로 가지 않게 하기 위함이다.
 * 다시 넣으면 번호가 바뀌므로, 뒤 자리를 원인으로 적은 개정 확인 기록은 새 연결로 옮긴다.
 * 합쳐진 자리가 원인인 기록은 규칙이 어느 별표로 가는지 안 뒤에 옮기도록 빼서 돌려준다.
 */
const replaceRows = async (
  manager: EntityManager,
  rows: LawVersionProvision[],
  merged: LawVersionProvision,
  annexes: SplitAnnex[],
): Promise<ChangeCheck[]> => {
  const {lawVersionId} = merged
  const tail = rows.slice(rows.indexOf(merged))
  const oldIds = tail.map(({id}) => id)
  const checks = await manager.findBy(ChangeCheck, {causeId: In(oldIds)})
  await manager.delete(ChangeCheck, {causeId: In(oldIds)})
  await manager.delete(LawVersionProvision, {id: In(oldIds)})
  await manager.insert(LawVersionProvision, [
    ...annexes.map(({provisionId, textId}) => ({
      lawVersionId,
      provisionId,
      textId,
      origin: merged.origin,
    })),
    ...tail.slice(1).map(({provisionId, textId, origin}) => ({
      lawVersionId,
      provisionId,
      textId,
      origin,
    })),
  ])
  const saved = await manager.findBy(LawVersionProvision, {lawVersionId})
  const newIds = new Map(saved.map(({id, provisionId}) => [provisionId, id]))
  const oldRows = new Map(tail.map((row) => [row.id, row]))
  const [ofMerged, others] = partition(
    checks,
    ({causeId}) => causeId === merged.id,
  )
  await insertChecks(
    manager,
    others.map((check) => ({
      ...check,
      causeId: newIds.get(oldRows.get(check.causeId)!.provisionId)!,
    })),
  )
  return ofMerged
}

// 처리 기록과 찾은 시각이 그대로 남게 번호까지 같은 값으로 다시 넣는다
const insertChecks = async (
  manager: EntityManager,
  checks: ChangeCheck[],
): Promise<void> => {
  if (checks.length === 0) return
  await manager.insert(ChangeCheck, checks)
}

// 규칙을 발췌한 원문이 든 별표로 옮긴다. 규칙의 조건과 값은 바꾸지 않는다
const moveRules = async (
  manager: EntityManager,
  fileStore: LawFileStoreService,
  {merged, annexes}: VersionSplit,
  movedPaths: Map<string, string[]>,
): Promise<void> => {
  const {textId: mergedTextId, provisionId} = merged
  const bases = await manager.findBy(RuleSetBasis, {textId: mergedTextId})
  if (bases.length === 0) return
  // 나눈 뒤에 새로 만든 묶음의 규칙은 이미 맞는 별표를 가리키므로, 합쳐진 글을 근거로 한 묶음만 옮긴다
  const rules = await manager.findBy(Rule, {
    provisionId,
    ruleSetId: In(bases.map(({ruleSetId}) => ruleSetId)),
  })
  const sources = await Promise.all(
    annexes.map(async (annex) => {
      const {body, files} = annex.content
      // 묶음 파일에서 나눈 별표는 파일에 다른 별표도 들어 있어 나눈 글만 본다
      const texts = await Promise.all(
        (body === '' ? files : []).map(async ({format, storagePath}) =>
          parseAnnexFile(format, await fileStore.readBytes(storagePath)),
        ),
      )
      return {annex, letters: toLetters([body, ...texts].join('\n'))}
    }),
  )
  for (const {id, ruleSetId, itemKey, quote} of rules) {
    const quoted = toLetters(quote)
    const found = sources.filter(
      ({letters}) => quoted !== '' && letters.includes(quoted),
    )
    const candidates = found.length > 0 ? found : sources
    // 옮겨 적으며 원문과 글자가 달라진 규칙은 '별표 4 제1호'처럼 항목 이름에 적힌 번호로 찾는다.
    // 항목 이름에 번호가 없으면 규칙이 가리키던 자리의 별표다
    const [namedPath = merged.provision.path] =
      /별표\s*\d+(?:\s*(?:의|-)\s*\d+)?/.exec(itemKey) ?? []
    const source =
      found.length === 1
        ? found[0]
        : candidates.find(({annex}) =>
            isSameAnnexNumber(annex.content.path, namedPath),
          )
    SplitError.assert(
      source,
      `규칙 ${id}(${itemKey})의 원문이 든 별표를 하나로 정할 수 없습니다`,
    )
    const {provisionId: movedTo, content} = source.annex
    await manager.update(Rule, id, {provisionId: movedTo})
    const paths = movedPaths.get(ruleSetId) ?? []
    movedPaths.set(ruleSetId, uniq([...paths, content.path]))
    logger.log(`  규칙 ${id} ${itemKey} → ${content.path}`)
  }
  for (const {id, ruleSetId, role, checkedBy, checkedAt} of bases) {
    const paths = movedPaths.get(ruleSetId) ?? []
    const targets = annexes.filter(({content}) => paths.includes(content.path))
    SplitError.assert(
      targets.length > 0,
      `근거 ${id}를 어느 별표로 옮길지 정할 수 없습니다`,
    )
    await manager.delete(RuleSetBasis, id)
    await manager.insert(
      RuleSetBasis,
      targets.map(({textId}) => ({
        ruleSetId,
        textId,
        role,
        checkedBy,
        checkedAt,
      })),
    )
    logger.log(`  규칙 묶음 ${ruleSetId}의 근거 → ${paths.join(', ')}`)
  }
}

/**
 * 합쳐진 별표 때문에 적힌 개정 확인 기록을 정리하고, 지운 '대기' 기록의 수를 돌려준다.
 * '대기'는 합쳐진 글과 견준 결과라 지우고 나눈 별표로 다시 찾는다. 사람이 처리한 기록은 나눈 별표로 옮긴다.
 */
const resetChecks = async (
  manager: EntityManager,
  law: Law,
  splits: VersionSplit[],
  movedPaths: Map<string, string[]>,
): Promise<number> => {
  const annexes = splits.flatMap((split) => split.annexes)
  const annexIds = uniq(annexes.map(({provisionId}) => provisionId))
  const pathById = new Map(
    annexes.map(({provisionId, content}) => [provisionId, content.path]),
  )
  const mergedIds = uniq(splits.map(({merged}) => merged.provisionId))
  // 합쳐진 자리가 없어지면, 개정 확인이 다음 버전에 이어 둔 'DELETED' 자리도 함께 없앤다
  const goneIds = mergedIds.filter((id) => !annexIds.includes(id))
  const rows = await manager.find(LawVersionProvision, {
    where: {
      lawVersion: {lawId: law.id},
      provisionId: In([...annexIds, ...goneIds]),
    },
    order: {id: 'ASC'},
  })
  const [goneRows, annexRows] = partition(rows, ({provisionId}) =>
    goneIds.includes(provisionId),
  )
  const pending = {
    causeId: In(rows.map(({id}) => id)),
    status: ChangeCheckStatus.대기,
  }
  const {affected} = await manager.delete(ChangeCheck, pending)
  const goneRowIds = goneRows.map(({id}) => id)
  const ofGone = await manager.findBy(ChangeCheck, {causeId: In(goneRowIds)})
  const detached = [
    ...splits.flatMap(({merged, checks}) =>
      checks.map((check) => ({check, versionId: merged.lawVersionId})),
    ),
    ...ofGone.map((check) => ({
      check,
      versionId: goneRows.find(({id}) => id === check.causeId)!.lawVersionId,
    })),
  ]
  const [waiting, done] = partition(
    detached,
    ({check}) => check.status === ChangeCheckStatus.대기,
  )
  const moved = done.map(({check, versionId}) => {
    const {id, targetRuleSetId, targetProvisionId} = check
    const candidates = annexRows.filter((row) => row.lawVersionId === versionId)
    const paths = targetRuleSetId ? (movedPaths.get(targetRuleSetId) ?? []) : []
    const cause =
      candidates.find((row) =>
        paths.includes(pathById.get(row.provisionId)!),
      ) ?? candidates[0]
    SplitError.assert(cause, `개정 확인 기록 ${id}를 옮길 별표가 없습니다`)
    return {
      ...check,
      causeId: cause.id,
      targetProvisionId: targetProvisionId && cause.provisionId,
    }
  })
  await manager.delete(ChangeCheck, {causeId: In(goneRowIds)})
  await insertChecks(manager, moved)
  await manager.delete(LawVersionProvision, {id: In(goneRowIds)})
  await manager.delete(ProvisionText, {
    provisionId: In(goneIds),
    contentHash: DELETED_HASH,
  })
  const droppedCount = (affected ?? 0) + waiting.length
  if (detached.length > 0 || droppedCount > 0)
    logger.log(
      `  개정 확인 기록: 처리한 것 ${moved.length}건을 옮기고 대기 ${droppedCount}건을 지웠습니다`,
    )
  return droppedCount
}

// 더 쓰지 않는 합쳐진 글과 자리를 지운다. 다른 곳에서 가리키면 외래 키가 막아 모두 되돌려진다
const removeMerged = async (
  manager: EntityManager,
  {textId, provisionId}: LawVersionProvision,
): Promise<void> => {
  const linkCount = await manager.countBy(ProvisionLink, {fromTextId: textId})
  SplitError.assert(linkCount === 0, '합쳐진 별표에 붙은 연결이 있습니다')
  // 개별 검수를 할 때 대조한 글은 검수 이력이 가리키므로 남긴다. 어느 시행본에도 이어지지 않아 화면에는 나오지 않는다
  const reviewCount = await manager.countBy(RuleReviewBasis, {textId})
  if (reviewCount > 0) {
    logger.log(`  검수 이력 ${reviewCount}건이 가리켜 합쳐진 글을 남깁니다`)
    return
  }
  await manager.delete(ProvisionChunk, {textId})
  await manager.delete(ProvisionText, textId)
  const textCount = await manager.countBy(ProvisionText, {provisionId})
  if (textCount === 0) await manager.delete(Provision, provisionId)
}

/** 나눈 뒤 지운 '대기' 기록의 수를 돌려준다 */
const splitLaw = async (
  manager: EntityManager,
  fileStore: LawFileStoreService,
  annexParser: AnnexParserService,
  name: string,
): Promise<number> => {
  const laws = await manager.findBy(Law, {kind: '자치법규', name})
  const [law] = laws
  SplitError.assert(
    law && laws.length === 1,
    `조례를 하나로 정할 수 없습니다: ${name}`,
  )
  const versions = await manager.find(LawVersion, {
    where: {lawId: law.id, contentSavedAt: Not(IsNull())},
    order: {effectiveDate: 'ASC'},
  })
  const splits: VersionSplit[] = []
  for (const version of versions) {
    const split = await splitVersion(manager, fileStore, law, version)
    const bundles = await splitBundles(manager, annexParser, law, version)
    for (const {merged, annexes} of [...(split ? [split] : []), ...bundles]) {
      const paths = annexes.map(
        ({content: {path, title, files}}) =>
          `${path}(${title.replace(/\s+/g, ' ')}, 파일 ${files.length}개)`,
      )
      logger.log(
        `${name} ${version.effectiveDate}: ${merged.provision.path}(파일 ${merged.text.files.length}개) → ${paths.join(' / ')}`,
      )
    }
    splits.push(...(split ? [split] : []), ...bundles)
  }
  if (splits.length === 0) {
    logger.log(`${name}: 나눌 별표가 없습니다`)
    return 0
  }
  const movedPaths = new Map<string, string[]>()
  const splitsByText = uniqBy(splits, ({merged}) => merged.textId)
  for (const split of splitsByText) {
    await moveRules(manager, fileStore, split, movedPaths)
  }
  const droppedCount = await resetChecks(manager, law, splits, movedPaths)
  for (const {merged} of splitsByText) await removeMerged(manager, merged)
  return droppedCount
}

void runCommand([DatabaseModule, ChangeModule], async (app) => {
  const args = process.argv.slice(2)
  const isApplying = args.includes('--apply')
  const names = args.filter((arg) => arg !== '--apply')
  const fileStore = app.get(LawFileStoreService)
  const annexParser = app.get(AnnexParserService)
  let droppedCount = 0
  await app
    .get(DataSource)
    .transaction(async (manager) => {
      const [lock] = (await manager.query(
        'SELECT pg_try_advisory_xact_lock($1) AS locked',
        [CHECK_LOCK_KEY],
      )) as {locked: boolean}[]
      SplitError.assert(lock?.locked, '법령 개정을 확인하고 있습니다')
      for (const name of names)
        droppedCount += await splitLaw(manager, fileStore, annexParser, name)
      if (!isApplying) throw new PreviewRollback()
    })
    .catch((error: unknown) => {
      if (!(error instanceof PreviewRollback)) throw error
    })
  if (isApplying && droppedCount > 0) {
    const count = await app.get(ChangeRecorderService).record(seoulToday())
    logger.log(`나눈 별표로 다시 확인할 일 ${count}건을 적었습니다`)
  }
  logger.log(
    isApplying
      ? '저장했습니다'
      : '미리보기라 저장하지 않았습니다. 저장하려면 --apply를 붙이세요',
  )
})
