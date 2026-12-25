import type {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import type {LegalProvision} from '@/legal/document/entities/legal-provision.entity'
import type {FindOperator, Repository} from 'typeorm'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import type {LegalChange} from './entities/legal-change.entity'
import {LegalChangeRecorderService} from './legal-change-recorder.service'

const NOW = new Date('2026-12-24T04:00:00+09:00')
const BEFORE = new Date('2026-12-20T00:00:00+09:00')

const version = (
  id: string,
  effectiveDate: string,
  contentFetchedAt: Date | null = BEFORE,
) => ({
  id,
  kind: '자치법규',
  sourceId: '2102923',
  serialNo: id,
  name: '울진군 군계획조례',
  localGovernment: '경상북도 울진군',
  effectiveDate,
  promulgationDate: effectiveDate,
  contentFetchedAt,
  createdAt: BEFORE,
  revisionType: contentFetchedAt ? '일부개정' : '폐지',
})

interface SetupOptions {
  versions?: ReturnType<typeof version>[]
  recorded?: Partial<LegalChange>[]
}

const setup = (options: SetupOptions = {}) => {
  const {
    versions = [version('1', '2023-05-01'), version('2', '2026-12-18')],
    recorded = [],
  } = options
  const saveChange = vi.fn(async (change: Partial<LegalChange>) => change)
  // 부칙은 비교하지 않으므로 kind 조건으로 걸러져야 한다
  const findProvisions = vi.fn(
    async ({
      where,
    }: {
      where: {documentId: string; kind: FindOperator<string>}
    }) =>
      [
        {kind: '호', path: '제57조제1항제15호'},
        {kind: '부칙', path: '부칙 1'},
      ]
        .filter(({kind}) =>
          (where.kind.value as unknown as string[]).includes(kind),
        )
        .map(({path}) => ({
          id: `조문${where.documentId}`,
          path,
          contentHash: where.documentId,
          isDeleted: false,
          sortOrder: 0,
        })),
  )
  const service = new LegalChangeRecorderService(
    {
      find: async () => recorded,
      save: saveChange,
    } as unknown as Repository<LegalChange>,
    {findBy: async () => versions} as unknown as Repository<LegalDocument>,
    {find: findProvisions} as unknown as Repository<LegalProvision>,
  )
  return {service, saveChange}
}

beforeEach(() => {
  vi.useFakeTimers({now: NOW, toFake: ['Date']})
})

afterEach(() => {
  vi.useRealTimers()
})

describe('LegalChangeRecorderService.record', () => {
  it('시행일이 이웃한 두 버전의 차이를 아직 알리지 않은 것으로 기록한다', async () => {
    const {service, saveChange} = setup()
    await service.record(null)
    expect(saveChange).toHaveBeenCalledTimes(1)
    const [change] = saveChange.mock.calls[0]!
    expect(change).toMatchObject({
      previousDocumentId: '1',
      documentId: '2',
      effectiveDate: '2026-12-18',
      changes: [
        {
          path: '제57조제1항제15호',
          kind: '수정',
          previousProvisionId: '조문1',
          provisionId: '조문2',
        },
      ],
    })
    expect(change.notifiedAt).toBeUndefined()
  })

  it('처음 확인할 때 이미 저장돼 있던 버전은 알린 것으로 적는다. 시행 전이면 시행일에는 다시 알린다', async () => {
    const {service, saveChange} = setup({
      versions: [
        version('1', '2023-05-01'),
        version('2', '2026-12-18'),
        version('3', '2027-02-01'),
      ],
    })
    await service.record(NOW)
    const saved = saveChange.mock.calls.map(([change]) => change)
    expect(saved).toMatchObject([
      {notifiedAt: NOW, effectiveNotifiedAt: NOW},
      {notifiedAt: NOW, effectiveNotifiedAt: null},
    ])
  })

  it('처음 확인하면서 새로 받은 버전은 알릴 것으로 남긴다', async () => {
    const {service, saveChange} = setup({
      versions: [version('1', '2023-05-01'), version('2', '2026-12-18', NOW)],
    })
    await service.record(NOW)
    expect(saveChange.mock.calls[0]![0].notifiedAt).toBeUndefined()
  })

  it('이미 있던 버전 앞에 뒤늦게 채운 지난 개정은 알린 것으로 적는다', async () => {
    const {service, saveChange} = setup({
      versions: [
        version('1', '2023-05-01'),
        {...version('2', '2026-01-01', NOW), createdAt: NOW},
        version('3', '2027-02-01'),
      ],
    })
    await service.record(null)
    const saved = saveChange.mock.calls.map(([change]) => change)
    expect(saved).toMatchObject([
      {documentId: '2', notifiedAt: NOW, effectiveNotifiedAt: NOW},
      // 시행 전인 버전은 시행일에 규칙을 재확인하지 않았으면 다시 알린다
      {documentId: '3', notifiedAt: NOW, effectiveNotifiedAt: null},
    ])
  })

  it('한 번에 새로 찾은 버전은 사이의 것도 모두 알릴 것으로 남긴다', async () => {
    const {service, saveChange} = setup({
      versions: [
        version('1', '2023-05-01'),
        {...version('2', '2026-01-01', NOW), createdAt: NOW},
        {...version('3', '2027-02-01', NOW), createdAt: NOW},
      ],
    })
    await service.record(null)
    for (const [change] of saveChange.mock.calls) {
      expect(change.notifiedAt).toBeUndefined()
    }
    expect(saveChange).toHaveBeenCalledTimes(2)
  })

  it('저장 목록에 새로 더한 법령을 처음 받은 버전은 알린 것으로 적고, 그 뒤에 나온 버전은 알릴 것으로 남긴다', async () => {
    const law = {kind: '법령', sourceId: '001823', name: '건축법'}
    const {service, saveChange} = setup({
      versions: [
        {...version('1', '2026-11-12'), ...law},
        {...version('2', '2027-02-12'), ...law},
        {...version('3', '2027-08-12', NOW), ...law, createdAt: NOW},
      ],
    })
    await service.record(null)
    const saved = saveChange.mock.calls.map(([change]) => change)
    expect(saved).toMatchObject([
      {documentId: '2', notifiedAt: NOW, effectiveNotifiedAt: null},
      {documentId: '3'},
    ])
    expect(saved[1]!.notifiedAt).toBeUndefined()
  })

  it('폐지는 조문 비교 없이 기록하고, 이미 기록한 폐지는 다시 기록하지 않는다', async () => {
    const versions = [
      version('1', '2023-05-01'),
      version('2', '2026-12-17', null),
    ]
    const first = setup({versions})
    await first.service.record(null)
    expect(first.saveChange.mock.calls).toHaveLength(1)
    expect(first.saveChange.mock.calls[0]![0]).toMatchObject({
      previousDocumentId: '1',
      documentId: '2',
      effectiveDate: '2026-12-17',
      changes: [],
    })

    const again = setup({
      versions,
      recorded: [
        {
          id: '7',
          previousDocumentId: '1',
          documentId: '2',
          effectiveDate: '2026-12-17',
          notifiedAt: BEFORE,
        },
      ],
    })
    await again.service.record(null)
    expect(again.saveChange).not.toHaveBeenCalled()
  })

  it('법제처가 시행일을 고치면 기록의 시행일도 고치고, 시행 전이면 그날 다시 알린다', async () => {
    const {service, saveChange} = setup({
      versions: [version('1', '2023-05-01'), version('2', '2027-03-01')],
      recorded: [
        {
          id: '7',
          previousDocumentId: '1',
          documentId: '2',
          effectiveDate: '2026-12-18',
          notifiedAt: BEFORE,
          effectiveNotifiedAt: BEFORE,
        },
      ],
    })
    await service.record(null)
    expect(saveChange.mock.calls[0]![0]).toMatchObject({
      id: '7',
      effectiveDate: '2027-03-01',
      notifiedAt: BEFORE,
      effectiveNotifiedAt: null,
    })
  })

  it('이미 기록한 짝은 다시 기록하지 않고, 사이에 새 버전이 끼면 그다음 버전도 다시 비교한다', async () => {
    const recorded = [
      {
        id: '7',
        previousDocumentId: '1',
        documentId: '3',
        effectiveDate: '2027-02-01',
        notifiedAt: BEFORE,
      },
    ]
    const [first, last] = [
      version('1', '2023-05-01'),
      version('3', '2027-02-01'),
    ]
    const same = setup({recorded, versions: [first, last]})
    await same.service.record(null)
    expect(same.saveChange).not.toHaveBeenCalled()

    const inserted = setup({
      recorded,
      versions: [first, last, version('2', '2026-12-18')],
    })
    await inserted.service.record(null)
    const saved = inserted.saveChange.mock.calls.map(([change]) => change)
    expect(saved).toMatchObject([
      {previousDocumentId: '1', documentId: '2'},
      {
        id: '7',
        previousDocumentId: '2',
        documentId: '3',
        notifiedAt: BEFORE,
      },
    ])
  })
})
