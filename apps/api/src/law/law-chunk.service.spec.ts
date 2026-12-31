import {EmbeddingConnectionError} from '@/common/errors/embedding.error'
import type {EmbeddingService} from '@/embedding/embedding.service'
import type {ProvisionChunk} from '@/law/entities/provision-chunk.entity'
import type {ChunkDraft} from '@/law/utils/provision-chunks'
import {toChunkWords} from '@/law/utils/search-words'
import {range} from 'lodash'
import type {DataSource, FindOperator} from 'typeorm'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {LawChunkService} from './law-chunk.service'
import type {LawQueryService} from './law-query.service'

const MODEL = 'bge-m3'

const toDraft = (textId: string, seq: number, content: string): ChunkDraft => ({
  textId,
  path: '제1조',
  seq,
  content,
  issues: [],
})

const toSaved = (
  id: string,
  textId: string,
  content: string,
  embeddingModel = MODEL,
) => ({
  id,
  textId,
  seq: 0,
  content,
  words: toChunkWords(content),
  embeddingModel,
})

// 어느 글의 벡터인지 알아볼 수 있게 글에 적힌 번호를 벡터로 쓴다
const vectorOf = (text: string): number[] => [Number(text.replace(/\D/g, ''))]

type SavedChunk = Omit<ProvisionChunk, 'embedding' | 'sourcePath'>

/** 조각 테이블을 배열로 흉내 낸다. 트랜잭션 안에서 부른 순서를 calls에 남긴다 */
const createSaving = (saved: SavedChunk[] = []) => {
  let rows: SavedChunk[] = [...saved]
  const calls: string[] = []
  const embedTexts = vi.fn(async (texts: string[]) => texts.map(vectorOf))
  const manager = {
    delete: async (_: unknown, {id}: {id: FindOperator<string>}) => {
      calls.push('delete')
      const ids = id.value as unknown as string[]
      rows = rows.filter((row) => !ids.includes(row.id))
    },
    insert: async (_: unknown, values: SavedChunk[]) => {
      calls.push('insert')
      rows = [...rows, ...values]
    },
    update: async (_: unknown, id: string, values: Partial<SavedChunk>) => {
      calls.push('update')
      rows = rows.map((row) => (row.id === id ? {...row, ...values} : row))
    },
  }
  const find = async ({
    where: {textId, embeddingModel},
  }: {
    where: {textId: FindOperator<string>; embeddingModel: string}
  }) => {
    const textIds = textId.value as unknown as string[]
    return rows.filter(
      (row) =>
        textIds.includes(row.textId) && row.embeddingModel === embeddingModel,
    )
  }
  const db = {
    getRepository: () => ({find}),
    transaction: (run: (value: typeof manager) => unknown) => run(manager),
  }
  const service = new LawChunkService(
    {model: MODEL, embedTexts} as unknown as EmbeddingService,
    {} as LawQueryService,
    db as unknown as DataSource,
  )
  return {service, embedTexts, calls, findRows: () => rows}
}

describe('LawChunkService.save', () => {
  it('여러 번에 나눠 임베딩해도 조각마다 제 벡터를 저장한다', async () => {
    const {service, embedTexts, findRows} = createSaving()
    const drafts = range(70).map((seq) => toDraft('10', seq, `글 ${seq}`))

    const result = await service.save(drafts)

    expect(result).toEqual({
      totalCount: 70,
      embeddedCount: 70,
      removedCount: 0,
      rewordedCount: 0,
    })
    expect(embedTexts.mock.calls.length).toBeGreaterThan(1)
    expect(findRows()).toEqual(
      drafts.map(({textId, seq, content, path}) => ({
        textId,
        seq,
        content,
        sourcePath: path,
        words: toChunkWords(content),
        embeddingModel: MODEL,
        embedding: [seq],
      })),
    )
  })

  it('이미 저장한 조각은 다시 임베딩하지 않는다', async () => {
    const saved = [toSaved('1', '10', '글 1')]
    const {service, embedTexts, calls, findRows} = createSaving(saved)

    const result = await service.save([toDraft('10', 0, '글 1')])

    expect(result).toEqual({
      totalCount: 1,
      embeddedCount: 0,
      removedCount: 0,
      rewordedCount: 0,
    })
    expect(embedTexts).not.toHaveBeenCalled()
    expect(calls).toEqual([])
    expect(findRows()).toEqual(saved)
  })

  it('낱말이 없거나 달라진 조각은 다시 임베딩하지 않고 낱말만 채운다', async () => {
    const {service, embedTexts, calls, findRows} = createSaving([
      {...toSaved('1', '10', '방화셔터'), words: []},
    ])

    const result = await service.save([toDraft('10', 0, '방화셔터')])

    expect(result).toMatchObject({embeddedCount: 0, rewordedCount: 1})
    expect(embedTexts).not.toHaveBeenCalled()
    expect(calls).toEqual(['update'])
    expect(findRows()[0]?.words).toEqual(toChunkWords('방화셔터'))
  })

  it('글이 바뀌면 옛 조각을 먼저 지우고 새 조각을 넣는다', async () => {
    const {service, calls, findRows} = createSaving([
      toSaved('1', '10', '글 1'),
    ])

    const result = await service.save([toDraft('10', 0, '글 2')])

    expect(result).toEqual({
      totalCount: 1,
      embeddedCount: 1,
      removedCount: 1,
      rewordedCount: 0,
    })
    // 같은 자리에는 한 행만 둘 수 있어 순서가 바뀌면 저장에 실패한다
    expect(calls).toEqual(['delete', 'insert'])
    expect(findRows().map(({content}) => content)).toEqual(['글 2'])
  })

  it('이번에 조각이 없는 글과 다른 모델의 조각은 그대로 둔다', async () => {
    const others = [
      toSaved('1', '20', '글 1'),
      toSaved('2', '10', '글 2', '다른 모델'),
    ]
    const {service, findRows} = createSaving(others)

    await service.save([toDraft('10', 0, '글 3')])

    expect(findRows()).toHaveLength(3)
    expect(findRows()).toEqual(expect.arrayContaining(others))
  })

  it('임베딩이 도중에 실패하면 옛 조각을 그대로 남긴다', async () => {
    const saved = [toSaved('1', '10', '옛 글 1')]
    const {service, embedTexts, calls, findRows} = createSaving(saved)
    embedTexts
      .mockImplementationOnce(async (texts) => texts.map(vectorOf))
      .mockRejectedValueOnce(new EmbeddingConnectionError())
    const drafts = range(70).map((seq) => toDraft('10', seq, `글 ${seq}`))

    await expect(service.save(drafts)).rejects.toThrow(EmbeddingConnectionError)

    expect(embedTexts).toHaveBeenCalledTimes(2)
    expect(calls).toEqual([])
    expect(findRows()).toEqual(saved)
  })
})

/**
 * 조회 조건은 기록하고, DB가 돌려줄 행은 정해 둔다. rows는 유사도, referenced는 번호, worded는 단어로 찾은 행이고
 * ratio는 벡터가 놓친 말이 든 조각의 비율이다
 */
const createSearching = (
  rows: object[] = [],
  referenced?: object[],
  worded: object[] = [],
  ratio = 0.001,
) => {
  const results = referenced ? [referenced, rows] : [rows]
  const findCurrentLaws = vi.fn(async (..._: unknown[]) => [
    {law: {name: '건축법'}, version: {id: '70'}, sourceUrl: 'url-70'},
    {law: {name: '주차장법'}, version: {id: '80'}, sourceUrl: 'url-80'},
  ])
  const builder = {
    innerJoin: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    addSelect: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    andWhere: vi.fn().mockReturnThis(),
    setParameters: vi.fn().mockReturnThis(),
    orderBy: vi.fn().mockReturnThis(),
    addOrderBy: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    getRawMany: vi.fn(async () => results.shift()),
  }
  const embedTexts = vi.fn(async () => [[0.1, 0.2]])
  const query = vi.fn(async (sql: string, values: unknown[]) => {
    const isCount = sql.includes('AS total')
    if (isCount)
      return (values[1] as string[]).map((word) => ({
        word,
        count: 5,
        total: 2000,
      }))
    const isRatio = sql.includes('AS ratio')
    if (!isRatio) return worded
    return (JSON.parse(values[1] as string) as unknown[]).map(() => ({ratio}))
  })
  const service = new LawChunkService(
    {model: MODEL, embedTexts} as unknown as EmbeddingService,
    {findCurrentLaws} as unknown as LawQueryService,
    {
      getRepository: () => ({createQueryBuilder: () => builder}),
      query,
    } as unknown as DataSource,
  )
  return {service, embedTexts, findCurrentLaws, builder, query}
}

describe('LawChunkService.search', () => {
  beforeEach(() => {
    // 한국 시간으로는 이미 다음 날(2026-12-31)이다
    vi.useFakeTimers({now: new Date('2026-12-30T16:00:00Z')})
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('찾은 조각에 유사도와 그 버전의 법 이름·원문 주소를 붙인다', async () => {
    const common = {path: '제1조', title: '목적', seq: 0, content: '글'}
    const {service} = createSearching([
      {...common, lawVersionId: '80', distance: 0.25},
      {...common, lawVersionId: '70', distance: 0.33333},
    ])

    const found = await service.search({question: '질문', limit: 5})

    expect(found).toEqual([
      {
        ...common,
        matchedBy: '의미',
        score: 0.75,
        lawName: '주차장법',
        sourceUrl: 'url-80',
      },
      {
        ...common,
        matchedBy: '의미',
        score: 0.6667,
        lawName: '건축법',
        sourceUrl: 'url-70',
      },
    ])
  })

  it('번호로 찾은 조각을 유사도와 관계없이 앞에 두고, 겹치는 조각은 한 번만 보여 준다', async () => {
    const toRow = (id: string, distance: number) => ({
      id,
      lawVersionId: '70',
      content: `글 ${id}`,
      distance,
    })
    const {service, builder} = createSearching(
      [toRow('1', 0.1), toRow('2', 0.2), toRow('3', 0.3)],
      [toRow('2', 0.2)],
    )

    const found = await service.search({question: '건축법 제61조', limit: 2})

    expect(
      found.map(({matchedBy, content}) => `${matchedBy} ${content}`),
    ).toEqual(['번호 글 2', '의미 글 1'])
    expect(builder.andWhere).toHaveBeenCalledWith(
      expect.stringContaining('provision.path'),
      {placeVersionIds: ['70'], placePaths: ['제61조']},
    )
  })

  it('번호가 없는 질문은 유사도로만 찾는다', async () => {
    const {service, builder} = createSearching()

    await service.search({question: '대지의 조경', limit: 5})

    expect(builder.getRawMany).toHaveBeenCalledTimes(1)
  })

  it('질문의 벡터로, 오늘 시행 중인 버전과 지금 모델의 조각에서만 찾는다', async () => {
    const {service, embedTexts, findCurrentLaws, builder} = createSearching()

    await service.search({question: '질문', limit: 7})

    expect(embedTexts).toHaveBeenCalledWith(['질문'])
    expect(findCurrentLaws).toHaveBeenCalledWith({}, '2026-12-31')
    expect(builder.where).toHaveBeenCalledWith('chunk.embeddingModel = :model')
    expect(builder.andWhere).toHaveBeenCalledWith(
      'placed.lawVersionId = ANY(:versionIds)',
    )
    expect(builder.setParameters).toHaveBeenCalledWith({
      vector: '[0.1,0.2]',
      model: MODEL,
      versionIds: ['70', '80'],
    })
    expect(builder.orderBy).toHaveBeenCalledWith('distance', 'ASC')
    expect(builder.limit).toHaveBeenCalledWith(50)
  })

  it('법 이름과 종류로 거른다', async () => {
    const {service, findCurrentLaws} = createSearching()

    await service.search({
      question: '질문',
      limit: 5,
      lawName: '건축법',
      kind: '법령',
    })

    expect(findCurrentLaws).toHaveBeenCalledWith(
      {name: '건축법', kind: '법령'},
      '2026-12-31',
    )
  })

  it('지역으로 거르면 국가 법령과 그 지역을 관할하는 조례에서 찾는다', async () => {
    const {service, findCurrentLaws} = createSearching()

    await service.search({
      question: '질문',
      limit: 5,
      regionCode: '4715010500102980003',
    })

    const [where] = findCurrentLaws.mock.calls[0] as [
      {regionCode: FindOperator<string>},
    ]
    // 국가 법령의 지역코드는 빈 문자열이다
    expect(where.regionCode.value).toEqual(['', '47', '4715', '47150'])
  })
})

describe('LawChunkService.search의 단어 순위', () => {
  const toRow = (id: string, content = `글 ${id}`) => ({
    id,
    lawVersionId: '70',
    path: '제1조',
    content,
    distance: 0.5,
  })
  const farm = toRow('9', '제목\n농막')
  const similar = ['1', '2', '3', '4'].map((id) => toRow(id))
  const toLabels = (found: {matchedBy: string; content: string}[]) =>
    found.map(({matchedBy, content}) => `${matchedBy} ${content.slice(-3)}`)

  it('단어만 적은 질문은 단어로 찾은 조각을 앞에 둔다', async () => {
    const {service, query} = createSearching(similar, undefined, [farm])

    const found = await service.search({question: '농막', limit: 2})

    expect(toLabels(found)).toEqual(['키워드 \n농막', '의미 글 1'])
    expect(query).toHaveBeenLastCalledWith(expect.any(String), [
      MODEL,
      ['70', '80'],
      ['농막'],
      ['농막'],
      [expect.any(Number)],
      50,
      '[0.1,0.2]',
      false,
    ])
  })

  it('문장에서는 벡터가 놓친 드문 말이 든 조각을 3위에 둔다', async () => {
    const {service} = createSearching(similar, undefined, [toRow('1'), farm])

    const found = await service.search({
      question: '농막을 지을 수 있나요?',
      limit: 4,
    })

    expect(toLabels(found)).toEqual([
      '의미+키워드 글 1',
      '의미 글 2',
      '키워드 \n농막',
      '의미 글 3',
    ])
  })

  it('벡터가 놓친 말이라도 흔한 말이면 올리지 않는다', async () => {
    const {service} = createSearching(similar, undefined, [farm], 0.3)

    const found = await service.search({
      question: '농막을 지을 수 있나요?',
      limit: 4,
    })

    expect(found.map(({matchedBy}) => matchedBy)).not.toContain('키워드')
  })

  it.each([
    ['의미', ['의미 글 1', '의미 글 2']],
    ['키워드', ['키워드 \n농막']],
  ] as const)(
    "mode가 '%s'면 번호로 찾지 않고 그 방식의 순위만 준다",
    async (mode, expected) => {
      const {service, builder} = createSearching(similar, undefined, [farm])

      const found = await service.search({
        question: '건축법 제61조 농막',
        limit: 2,
        mode,
      })

      expect(toLabels(found)).toEqual(expected)
      expect(builder.andWhere).not.toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({placePaths: expect.anything()}),
      )
    },
  )

  it('찾을 단어가 없는 질문이면 단어로 찾지 않는다', async () => {
    const {service, query} = createSearching(similar)

    expect(await service.search({question: '?', limit: 5})).toHaveLength(4)
    expect(query).not.toHaveBeenCalled()
  })

  it.each([
    ['대지의 조경', true],
    ['건축법 부칙의 경과조치', false],
  ])('%s: 부칙을 빼는지 %s', async (question, isExcluded) => {
    const {service, builder, query} = createSearching(similar)

    await service.search({question, limit: 5})

    const conditions = builder.andWhere.mock.calls.map(([sql]) => String(sql))
    expect(conditions.some((sql) => sql.includes('부칙'))).toBe(isExcluded)
    const search = query.mock.calls.find(([sql]) => sql.includes('candidate'))
    expect(search?.[1].at(-1)).toBe(!isExcluded)
  })
})
