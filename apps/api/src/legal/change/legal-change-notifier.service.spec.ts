import {SlackResponseError} from '@/common/errors/slack.error'
import type {SlackService} from '@/legal/change/slack.service'
import {Logger} from '@nestjs/common'
import type {ConfigService} from '@nestjs/config'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import type {Repository} from 'typeorm'
import type {LegalChange} from './entities/legal-change.entity'
import {LegalChangeNotifierService} from './legal-change-notifier.service'
import type {LegalChangeQueryService} from './legal-change-query.service'

interface Row {
  id: string
  effectiveDate: string
  notifiedAt: Date | null
  effectiveNotifiedAt: Date | null
}

const row = (overrides: Partial<Row> = {}): Row => ({
  id: '1',
  effectiveDate: '2027-03-01',
  notifiedAt: null,
  effectiveNotifiedAt: null,
  ...overrides,
})

const RULE = {
  ruleId: '7',
  changedArticles: ['제59조제4호'],
  result: '변경됨',
  zoningDistrict: '제2종일반주거지역',
  metric: '건폐율',
  maxPercent: 60,
}

const RUN = {failures: [], checkedCount: 160}
const NO_CHANGE = '[ARCHI] 법령 변경사항 없음 (법령·조례 160개 확인)'

// 저장된 행을 직접 고치는 가짜 저장소. 전송 뒤 무엇이 적혔는지 행으로 확인한다
const setup = (rows: Row[], rules: object[] = [RULE], isConfigured = true) => {
  const send = vi.fn(async (_text: string) => {})
  const update = async (
    _entity: unknown,
    where: {id: {value: string[]}},
    values: Partial<Row>,
  ) => {
    rows
      .filter(({id}) => where.id.value.includes(id))
      .forEach((item) => Object.assign(item, values))
  }
  const repository = {
    find: async () =>
      rows
        .filter((item) => !item.notifiedAt || !item.effectiveNotifiedAt)
        .map((item) => ({...item})),
    manager: {
      transaction: (work: (manager: object) => Promise<void>) => work({update}),
    },
  }
  const service = new LegalChangeNotifierService(
    {get: () => undefined} as unknown as ConfigService,
    {send, isConfigured: () => isConfigured} as unknown as SlackService,
    {
      getLegalChanges: async () => ({
        changes: rows.map(({id, effectiveDate}) => ({
          id,
          documentName: `조례${id}`,
          localGovernmentName: null,
          effectiveFrom: effectiveDate,
          isUpcoming: effectiveDate > '2026-12-24',
          sourceUrl: 'https://www.law.go.kr',
          articles: [],
          rules,
          unlinkedRuleCount: 0,
        })),
      }),
    } as unknown as LegalChangeQueryService,
    repository as unknown as Repository<LegalChange>,
  )
  return {service, send, rows}
}

beforeEach(() => {
  vi.useFakeTimers({now: new Date('2026-12-24T04:00:00+09:00')})
  vi.spyOn(Logger.prototype, 'error').mockReturnValue()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('LegalChangeNotifierService', () => {
  it('바뀐 것도 실패도 없는 날에는 변경사항 없음을 보낸다', async () => {
    const {service, send} = setup([])
    expect(await service.notify(RUN)).toEqual({
      slackResult: '전송함',
      slackError: null,
    })
    expect(send.mock.calls[0][0]).toBe(NO_CHANGE)
  })

  it('시행 전 개정을 보내면 공포를 알린 일시만 적고 다음 날에는 다시 알리지 않는다', async () => {
    const {service, send, rows} = setup([row()])
    expect((await service.notify(RUN)).slackResult).toBe('전송함')
    expect(rows[0].notifiedAt).not.toBeNull()
    expect(rows[0].effectiveNotifiedAt).toBeNull()
    await service.notify(RUN)
    expect(send.mock.calls[1][0]).toBe(NO_CHANGE)
  })

  it('이미 시행된 개정은 한 번만 알린다', async () => {
    const {service, send, rows} = setup([row({effectiveDate: '2026-12-24'})])
    await service.notify(RUN)
    expect(rows[0].notifiedAt).not.toBeNull()
    expect(rows[0].effectiveNotifiedAt).not.toBeNull()
    await service.notify(RUN)
    expect(send.mock.calls[1][0]).toBe(NO_CHANGE)
  })

  it('전송에 실패하면 알린 일시를 비워 두고 다음에 다시 보낸다', async () => {
    const {service, send, rows} = setup([row()])
    send.mockRejectedValueOnce(
      Object.assign(new SlackResponseError(), {
        status: 404,
        reason: 'no_service',
      }),
    )
    expect(await service.notify(RUN)).toEqual({
      slackResult: '전송실패',
      slackError: 'SlackResponseError(404, no_service)',
    })
    expect(rows[0].notifiedAt).toBeNull()
    expect((await service.notify(RUN)).slackResult).toBe('전송함')
    expect(rows[0].notifiedAt).not.toBeNull()
  })

  it('시행일이 됐는데 재확인할 규칙이 남아 있으면 한 번 더 알린다', async () => {
    const known = {effectiveDate: '2026-12-24', notifiedAt: new Date(0)}
    const {service, send, rows} = setup([row(known)])
    expect((await service.notify(RUN)).slackResult).toBe('전송함')
    expect(send.mock.calls[0][0]).toContain('아직 재확인하지 않음')
    expect(rows[0].notifiedAt).toEqual(new Date(0))
    expect(rows[0].effectiveNotifiedAt).not.toBeNull()

    const reviewed = setup([row(known)], [])
    await reviewed.service.notify(RUN)
    expect(reviewed.send.mock.calls[0][0]).toBe(NO_CHANGE)
  })

  it('확인 실패만 있어도 보낸다', async () => {
    const {service, send} = setup([])
    await service.notify({
      ...RUN,
      failures: [{target: '조례', reason: 'LawConnectionError'}],
    })
    expect(send.mock.calls[0][0]).toContain('법령 개정 확인 실패 1건')
  })

  it('웹훅 주소가 없으면 보내지 않고 알린 일시도 적지 않는다', async () => {
    const {service, send, rows} = setup([row()], [RULE], false)
    expect((await service.notify(RUN)).slackResult).toBe('설정없음')
    expect(send).not.toHaveBeenCalled()
    expect(rows[0].notifiedAt).toBeNull()
  })
})
