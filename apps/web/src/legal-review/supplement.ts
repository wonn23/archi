import type {
  LegalReviewResponse,
  ReviewFreshness,
  HistorySnapshot,
} from '@archi/types'
import type {Sheet} from 'write-excel-file/browser'
import isEqual from 'lodash/isEqual'
import {keys, labels, conditionDisplay} from './conditions'

// 일정 등록 여부와 실행 스위치는 서로 다른 상태다.
export const scheduleText = ({
  schedule,
  scheduleRegistered,
}: ReviewFreshness) =>
  scheduleRegistered === false || !schedule.trim() ? '일정 미등록' : schedule

export const validFreshness = (data: ReviewFreshness) =>
  typeof data?.enabled === 'boolean' &&
  typeof data.schedule === 'string' &&
  (data.scheduleRegistered === undefined ||
    typeof data.scheduleRegistered === 'boolean') &&
  Array.isArray(data.scopes) &&
  data.scopes.every(
    (s) =>
      typeof s.scope === 'string' &&
      Array.isArray(s.holds) &&
      s.holds.every((h) => typeof h.reason === 'string'),
  )
export const grounds = ({items, routes}: LegalReviewResponse) =>
  [...items.flatMap((i) => i.branches), ...routes].flatMap((b) => b.evidence)
export const validSupplement = (data: LegalReviewResponse) => {
  const {supplement: s, generationId} = data
  if (s === undefined) return true
  if (
    !s ||
    !validFreshness(s.freshness) ||
    s.freshness.generationId !== generationId ||
    !Array.isArray(s.checks) ||
    !Array.isArray(s.links) ||
    (s.modelNotice != null && typeof s.modelNotice !== 'string')
  )
    return false
  const evidence = grounds(data)
  const pending = s.pendingLinks ?? []
  const refs = new Set(evidence.map((e) => e.ref))
  if (
    !Array.isArray(pending) ||
    refs.has('P0') ||
    (s.pendingLinks !== undefined &&
      data.pendingPaths.some(
        (path) =>
          path.key.startsWith('판본관계/') &&
          !pending.some(
            (l) => path.key.endsWith('/' + l.id) && l.note === path.reason,
          ),
      )) ||
    pending.some(
      ({id, src, target, state, note}) =>
        state !== '미완료' ||
        id !== src + '→' + target ||
        !note ||
        !src ||
        !target ||
        [src, target].includes('P0') ||
        refs.has(src) === refs.has(target) ||
        !data.pendingPaths.some(
          (path) =>
            path.key.endsWith('/' + id) &&
            path.reason === note &&
            path.nextQuestion,
        ) ||
        s.links.some((l) => l.previous.ref === src && l.current.ref === target),
    )
  )
    return false
  return (
    s.checks.every(
      (c) =>
        c.status === '보류' &&
        [c.topic, c.reason, c.condition, c.question].every(
          (v) => typeof v === 'string',
        ) &&
        Array.isArray(c.refs) &&
        c.refs.every((ref) => evidence.some((e) => e.ref === ref)),
    ) &&
    s.links.every(
      (l) =>
        l.relation === '대조후보' &&
        [l.previous, l.current].every((g) =>
          evidence.some((e) => isEqual(e, g)),
        ),
    )
  )
}

export const supplementSheets = ({
  runId,
  result,
  input,
  inputDigest,
  holdDigest,
}: HistorySnapshot): Sheet<Blob>[] => {
  const s = result?.supplement
  if (!s) return []
  const sheet = (
    name: string,
    columns: string[],
    rows: unknown[][],
  ): Sheet<Blob> => ({
    sheet: name,
    stickyRowsCount: 1,
    columns: [{width: 41}, ...columns.map(() => ({width: 30}))],
    data: [['실행 ID', ...columns], ...rows.map((r) => [runId, ...r])].map(
      (row) => row.map((v) => ({value: String(v ?? '미확인'), wrap: true})),
    ),
  })
  const {freshness: f} = s
  const pending = s.pendingLinks ?? []
  const paths = result?.pendingPaths ?? []
  return [
    sheet(
      '검토 조건',
      ['항목', '입력값'],
      [
        ['입력 지문', inputDigest],
        ['보류 지문', holdDigest],
        ['신청일', input.eventDate],
        ['추천 안내', s.modelNotice ?? '안내 없음'],
        ...keys.map((k) => [labels[k], conditionDisplay(input[k])]),
      ],
    ),
    sheet(
      '확인 질문',
      ['분야', '조건', '상태', '사유', '다음 질문', '근거 키 목록'],
      s.checks.map((c) => [
        c.topic,
        c.condition,
        c.status,
        c.reason,
        c.question,
        JSON.stringify(c.refs),
      ]),
    ),
    sheet(
      '신구 대조',
      [
        '순번',
        '관계',
        '사유',
        '시점',
        '근거 키',
        '명칭',
        '위치',
        '판본',
        '시행일',
        '관할',
        '역할',
        '상태',
        '원문 지문',
      ],
      s.links.flatMap((l, i) =>
        [l.previous, l.current].map((e, j) => [
          i + 1,
          l.relation,
          l.reason,
          j ? '신' : '구',
          e.ref,
          e.title,
          e.path,
          e.serial,
          e.effective,
          e.jurisdiction,
          e.role,
          e.state,
          e.contentHash,
        ]),
      ),
    ),
    sheet(
      '당시 갱신',
      [
        '일정 사용',
        '주기',
        '세대',
        '게시',
        '범위',
        '영향 항목',
        '상태',
        '마지막 시도',
        '전량 성공',
        '마지막 실패',
        '실패 사유',
        '재시도 예정',
        '재시도 횟수',
        '보류 키',
        '버전',
        '보류 사유',
      ],
      (f.scopes.length ? f.scopes : [null]).flatMap((t) =>
        (t?.holds.length ? t.holds : [null]).map((h) => [
          f.enabled ? '활성' : '비활성',
          scheduleText(f),
          f.generationId,
          f.publishedAt,
          t?.scope,
          t?.topic,
          t?.state,
          t?.lastAttemptAt,
          t?.lastSuccessAt,
          t?.lastFailureAt,
          t?.failure,
          t?.retryAt,
          t?.retries,
          h?.key,
          h?.epoch,
          h?.reason,
        ]),
      ),
    ),
    ...(pending.length
      ? [
          sheet(
            '미완료 판본 관계',
            ['관계 ID', '종전 후보', '후속 후보', '유형', '상태', '사유'],
            pending.map((l) => [
              l.id,
              l.src,
              l.target,
              l.kind,
              l.state,
              l.note,
            ]),
          ),
        ]
      : []),
    ...(s.pendingLinks !== undefined && paths.length
      ? [
          sheet(
            '미해결 경로',
            ['경로', '사유', '다음 질문'],
            paths.map((p) => [p.key, p.reason, p.nextQuestion]),
          ),
        ]
      : []),
  ]
}
