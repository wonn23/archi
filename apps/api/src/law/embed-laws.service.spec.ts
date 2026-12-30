import {describe, expect, it} from 'vitest'
import {needsFileParsing} from '@/law/utils/embed-target'
import {EmbedLawsService} from './embed-laws.service'
import type {LawFileStoreService} from './law-file-store.service'
import type {LawProvision, LawQueryService} from './law-query.service'

const toProvision = (values: Partial<LawProvision>): LawProvision => ({
  textId: '1',
  path: '제1조',
  title: '',
  body: '글',
  items: [],
  files: [],
  ...values,
})

const FILE = {format: 'HWP', url: '', storagePath: '별표 1-1.hwp', sha256: ''}

describe('EmbedLawsService', () => {
  it('시행 중인 법마다 조문과 별표를 돌려주고 전체 자리는 뺀다', async () => {
    const service = new EmbedLawsService(
      {
        findCurrentLaws: async () => [
          {law: {name: '건축법'}, version: {id: '70'}, sourceUrl: 'url'},
        ],
        findProvisions: async () =>
          ['전체', '제1조', '별표 1'].map((path) => toProvision({path})),
      } as unknown as LawQueryService,
      {} as LawFileStoreService,
    )

    const targets = []
    for await (const target of service.findEmbedTargets()) targets.push(target)

    expect(targets).toHaveLength(1)
    expect(targets[0]?.provisions.map(({path}) => path)).toEqual([
      '제1조',
      '별표 1',
    ])
  })

  it('글이 있으면 그대로, 없으면 보관한 파일에서 읽어 순서대로 잇는다', async () => {
    const contents: Record<string, number[]> = {
      '1.txt': [0xba, 0xb0],
      '2.txt': [0xc7, 0xa5],
    }
    const service = new EmbedLawsService(
      {} as LawQueryService,
      {
        readBytes: async (path: string) => Buffer.from(contents[path]!),
      } as unknown as LawFileStoreService,
    )
    const files = ['1.txt', '2.txt'].map((storagePath) => ({
      ...FILE,
      format: 'TXT',
      storagePath,
    }))

    expect(await service.readProvisionText(toProvision({files}))).toBe('글')
    expect(
      await service.readProvisionText(toProvision({body: '', files})),
    ).toBe('별\n\n표')
    const missing = toProvision({body: '', files: [{...FILE, storagePath: ''}]})
    await expect(service.readProvisionText(missing)).rejects.toThrow(
      '보관한 파일이 없습니다',
    )
  })

  it('글이 없고 파일만 있을 때만 파일을 파싱한다', () => {
    expect(needsFileParsing(toProvision({body: '', files: [FILE]}))).toBe(true)
    expect(needsFileParsing(toProvision({files: [FILE]}))).toBe(false)
    expect(needsFileParsing(toProvision({body: ''}))).toBe(false)
  })
})
