import {conditionsOf} from './conditions'
import {validSupplement, supplementSheets} from './supplement'
import isEqual from 'lodash/isEqual'
import type {HistoryExport, HistorySnapshot, HistoryRequest} from '@archi/types'
import axios from 'axios'
import type {Sheet} from 'write-excel-file/browser'

export const validId = (value: string) =>
  /^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(value)
export const checkSnapshot = (record: HistorySnapshot, id?: string) => {
  const {runId, state, result, asOf, input, generationId, catalog, resumable} =
    record
  if (
    !validId(runId) ||
    (id && runId !== id) ||
    !['시작', '중단', '저장완료'].includes(state) ||
    !input ||
    input.action !== '신축' ||
    [input.uses, input.zones].some(
      (v) =>
        v != null &&
        (!Array.isArray(v) || v.some((n) => typeof n !== 'string')),
    ) ||
    !record.inputDigest ||
    !record.catalogHash ||
    !record.engine ||
    typeof resumable !== 'boolean' ||
    !Number.isInteger(record.step) ||
    !Number.isInteger(record.holdCount) ||
    input.asOf !== asOf ||
    (state === '시작') !== (result === null) ||
    (state === '저장완료' && resumable) ||
    (result &&
      (result.runId !== runId ||
        result.generationId !== generationId ||
        result.catalog !== catalog ||
        result.asOf !== asOf ||
        result.jurisdiction !== input.jurisdiction ||
        result.complete !== false ||
        result.automaticComparison !== false ||
        !Array.isArray(result.items) ||
        !Array.isArray(result.routes) ||
        !result.progress ||
        !Array.isArray(result.questions) ||
        !Array.isArray(result.pendingPaths) ||
        !Array.isArray(result.unknownBranches) ||
        !Array.isArray(result.unknownInputs) ||
        !Array.isArray(result.impacted) ||
        [...result.routes, ...result.items.flatMap((i) => i.branches)].some(
          (b) =>
            !Array.isArray(b.evidence) ||
            b.evidence.some((e) => !e || typeof e.path !== 'string') ||
            !Array.isArray(b.requests) ||
            !Array.isArray(b.relations),
        ) ||
        !validSupplement(result) ||
        (['S5-A-v2', 'S5-A-v3', 'S5-A-v4'].includes(record.engine) &&
          !result.supplement) ||
        (record.engine === 'S5-A-v1' && !!result.supplement) ||
        result.items.some(
          (i) =>
            !Array.isArray(i.inputs) ||
            i.applicability !== '미확인' ||
            i.verdict !== '보류',
        )))
  )
    throw new Error('실행 ID 또는 저장 판본을 확인할 수 없습니다.')
  return record
}
export const evidenceSheet = (
  record: HistorySnapshot,
  file: HistoryExport,
): Sheet<Blob> => {
  const {runId, state, result} = checkSnapshot(record)
  const {rows} = file
  if (
    state !== '저장완료' ||
    !result ||
    file.runId !== runId ||
    rows.some((row) => row.runId !== runId)
  )
    throw new Error('화면과 내보낼 기록이 일치하지 않습니다.')
  const expected = [
    ...result.items,
    {label: '추가 경로', branches: result.routes},
  ].flatMap(({label, branches}) =>
    branches.flatMap(({key, zone, use, evidence}) =>
      evidence.map((ground) => ({
        runId,
        topic: label,
        branch: JSON.stringify([key, zone, use]),
        ground,
      })),
    ),
  )
  if (!isEqual(expected, rows) || !isEqual(result.supplement, file.supplement))
    throw new Error('저장된 근거와 출력할 근거가 다릅니다.')
  const header = [
    '실행 ID',
    '검토 항목',
    '분기',
    '역할',
    '확인 상태',
    '근거 키',
    '제목',
    '위치',
    '판본',
    '시행일',
    '관할',
    '원문 지문',
    '확인 사유',
    '필요 자료',
    '다음 질문',
    '법적 기준일',
    '자료 확인 시각',
    '세대',
    '카탈로그',
    '실행기',
  ]
  const values = rows.map(({topic, branch, ground}) => {
    const {
      role,
      state,
      ref,
      title,
      path,
      serial,
      effective,
      jurisdiction,
      contentHash,
      reason,
      needed,
      nextQuestion,
    } = ground
    return [
      runId,
      topic,
      branch,
      role,
      state,
      ref,
      title,
      path,
      serial,
      effective,
      jurisdiction,
      contentHash,
      reason,
      needed,
      nextQuestion,
      record.asOf,
      record.knownAt,
      String(record.generationId),
      record.catalog,
      record.engine,
    ]
  })
  return {
    sheet: '검토 근거',
    stickyRowsCount: 1,
    columns: header.map((_, i) => ({width: i === 0 ? 42 : 26})),
    data: [header, ...values].map((row) =>
      row.map((value) => ({value: value ?? '', wrap: true})),
    ),
  }
}
export type Task =
  | {kind: 'start'; body: HistoryRequest}
  | {kind: 'load'; id: string}
  | {kind: 'resume'; record: HistorySnapshot; budget?: number}
  | {kind: 'export'; record: HistorySnapshot}
const base = '/api/legal/history'
export const historyRequest = async (task: Task, signal: AbortSignal) => {
  const config = {signal, timeout: 25000}
  if (task.kind === 'start') {
    const {body} = task
    const {data} = await axios.post<HistorySnapshot>(base, body, config)
    if (
      !isEqual(conditionsOf(data.input), conditionsOf(body.input)) ||
      data.state !== '시작' ||
      data.runId === body.input.previousRunId ||
      (data.input.previousRunId ?? null) !==
        (body.input.previousRunId ?? null) ||
      data.projectKey !== (body.projectKey ?? null)
    )
      throw new Error('원 실행과 새 실행을 구분하지 못했습니다.')
    return checkSnapshot(data)
  }
  const id = task.kind === 'load' ? task.id : task.record.runId
  if (!validId(id)) throw new Error('실행 ID 형식을 확인하세요.')
  const url = base + '/' + id
  if (task.kind === 'load')
    return checkSnapshot(
      (await axios.get<HistorySnapshot>(url, config)).data,
      id,
    )
  const {record} = task
  if (task.kind === 'resume') {
    const {budget} = task
    if (!record.resumable)
      throw new Error('이 기록은 이어서 검토할 수 없습니다.')
    const {input, projectKey} = record
    const {data} = await axios.post<HistorySnapshot>(
      url + '/resume',
      {input: {...input, nodeBudget: budget ?? input.nodeBudget}, projectKey},
      config,
    )
    if (
      !isEqual(data.input, record.input) ||
      data.holdDigest !== record.holdDigest ||
      data.inputDigest !== record.inputDigest ||
      data.catalogHash !== record.catalogHash ||
      data.generationId !== record.generationId ||
      data.engine !== record.engine ||
      data.step <= record.step
    )
      throw new Error('진행 단계 또는 저장 기준이 일치하지 않습니다.')
    return checkSnapshot(data, id)
  }
  const {data} = await axios.get<HistoryExport>(url + '/export', config)
  const sheet = evidenceSheet(record, data)
  const {default: write} = await import('write-excel-file/browser')
  const blob = await write([sheet, ...supplementSheets(record)]).toBlob()
  signal.throwIfAborted()
  const link = document.createElement('a')
  link.download = 'ARCHI_검토근거_' + id + '.xlsx'
  link.href = URL.createObjectURL(blob)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  return record
}
export const historyError = (error: unknown) => {
  if (!axios.isAxiosError(error))
    return error instanceof Error ? error.message : '기록을 확인할 수 없습니다.'
  switch (error.response?.status) {
    case 400:
      return '입력 조건과 실행 ID를 확인하세요. 합산은 자동 추가되므로 실제 용도만 입력하세요.'
    case 401:
    case 403:
      return '이 기록을 열 권한이 없습니다.'
    case 404:
      return '기록을 찾지 못했습니다. 실행 ID를 확인하세요.'
    case 410:
      return '임시 기록의 보관 기한이 지났습니다.'
    case 409:
      return '입력이나 기준이 변경됐거나 실행이 종료됐습니다. 원 기록을 다시 확인하세요.'
    default:
      return '서버 응답을 확인할 수 없습니다.'
  }
}
