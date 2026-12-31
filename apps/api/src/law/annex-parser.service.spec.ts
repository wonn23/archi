import {describe, expect, it} from 'vitest'
import type {EmbedTarget} from '@/law/utils/embed-target'
import {toArchive} from '@/law/utils/archive.fixture'
import {AnnexParserService} from './annex-parser.service'
import type {LawFileStoreService} from './law-file-store.service'
import type {LawProvision} from './law-query.service'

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

describe('AnnexParserService', () => {
  it('별표마다 읽은 글을 돌려주고, 못 읽은 별표는 이유를 남기고 계속한다', async () => {
    const contents: Record<string, Buffer> = {
      // "별표표표표표"를 EUC-KR로 적은 것
      'ok.txt': Buffer.from([
        0xba,
        0xb0,
        ...Array(5).fill([0xc7, 0xa5]).flat(),
      ]),
      'broken.hwp': Buffer.from('깨진 파일'),
    }
    const service = new AnnexParserService({
      readBytes: async (path: string) => contents[path]!,
    } as unknown as LawFileStoreService)
    const ok = {...FILE, format: 'TXT', storagePath: 'ok.txt'}
    const broken = {...FILE, storagePath: 'broken.hwp'}
    const parseAll = (kind: string, provisions: Partial<LawProvision>[]) =>
      service.parseAnnexes({
        law: {kind},
        provisions: provisions.map(toProvision),
      } as unknown as EmbedTarget)

    const ordinance = await parseAll('자치법규', [
      {path: '제1조'},
      {path: '별표 1', body: '', files: [broken]},
      {path: '별표 2', body: '', files: [ok, broken]},
      {path: '별표 3', body: '', files: [ok, ok]},
      {path: '별표 4', body: '', files: [{...FILE, storagePath: ''}]},
    ])
    expect(ordinance.map(({path}) => path)).toEqual([
      '별표 1',
      '별표 2',
      '별표 3',
      '별표 4',
    ])
    expect(ordinance[0]).toMatchObject({text: null, source: null})
    expect(ordinance[0]?.issues).toHaveLength(1)
    expect(ordinance[1]).toMatchObject({text: '별표표표표표', source: 'TXT'})
    expect(ordinance[1]?.issues).toHaveLength(1)
    expect(ordinance[2]).toMatchObject({
      text: '별표표표표표\n\n별표표표표표',
      source: 'TXT+TXT',
      issues: [],
    })
    expect(ordinance[3]).toMatchObject({
      text: null,
      issues: ['HWP: 보관한 파일이 없습니다'],
    })

    const law = await parseAll('법령', [
      // HWP가 깨졌으면 다음 형식을 읽는다
      {path: '별표 1', body: '별표표표표표', files: [ok, broken]},
      // 읽을 수 있는 파일이 없으면 DB 본문을 쓴다
      {path: '별표 2', body: '본문', files: [broken]},
    ])
    expect(law[0]).toMatchObject({source: 'TXT', issues: []})
    expect(law[1]).toMatchObject({text: '본문', source: '본문'})
    expect(law[1]?.issues).toHaveLength(1)
  })

  it('ZIP을 풀어 별표마다 보관하고, 번호를 모르는 파일이 있으면 나누지 않는다', async () => {
    // '[별표 N]'을 EUC-KR로 적은 것
    const toAnnex = (no: number) =>
      Buffer.from([0x5b, 0xba, 0xb0, 0xc7, 0xa5, 0x20, 0x30 + no, 0x5d])
    const toFile = (name: string, data: Buffer) => ({
      name: Buffer.from(name),
      data,
      flags: 0x800,
    })
    const archives: Record<string, Buffer> = {
      '폴더/묶음.zip': toArchive([
        toFile('나.txt', toAnnex(2)),
        toFile('가.txt', toAnnex(1)),
      ]),
      '폴더/모름.zip': toArchive([
        toFile('가.txt', toAnnex(1)),
        toFile('다.txt', Buffer.from('abc')),
      ]),
    }
    const service = new AnnexParserService({
      readBytes: async (path: string) => archives[path]!,
      saveFile: async (storagePath: string, _: Buffer, source: object) => ({
        ...source,
        storagePath,
        sha256: 'x',
      }),
    } as unknown as LawFileStoreService)
    const toBundle = (storagePath: string) => ({
      path: '별표 1~2',
      title: '[별표 1~2]',
      body: '',
      items: [],
      files: [{format: 'ZIP', url: '주소', storagePath, sha256: 'z'}],
      contentHash: 'x',
    })

    const contents = await service.splitBundle(toBundle('폴더/묶음.zip'), [])
    expect(contents.map(({path, files}) => [path, files])).toEqual(
      ['별표 1', '별표 2'].map((path) => [
        path,
        [
          {
            format: 'TXT',
            url: '주소',
            storagePath: `폴더/${path}-1.txt`,
            sha256: 'x',
          },
        ],
      ]),
    )
    const unknown = toBundle('폴더/모름.zip')
    expect(await service.splitBundle(unknown, [])).toEqual([unknown])
  })

  it('묶음 파일을 별표마다 나누고, 다시 읽을 때는 그 별표의 글만 준다', async () => {
    // "[별표 1]\n표\n[별표 2]\n별"을 EUC-KR로 적은 것
    const annex = [0xba, 0xb0, 0xc7, 0xa5]
    const heading = (no: number) => [
      0x5b,
      ...annex,
      0x20,
      0x30 + no,
      0x5d,
      0x0a,
    ]
    const bytes = Buffer.from([
      ...heading(1),
      ...[0xc7, 0xa5, 0x0a],
      ...heading(2),
      ...[0xba, 0xb0],
    ])
    const service = new AnnexParserService({
      readBytes: async () => bytes,
    } as unknown as LawFileStoreService)
    const files = [{...FILE, format: 'TXT'}]
    const article = {
      path: '제1조',
      title: '',
      body: '글',
      items: [],
      files: [],
      contentHash: 'x',
    }
    const bundle = {...article, path: '별표', body: '', files}

    const contents = await service.splitBundles([article, bundle])

    expect(contents.map(({path, body}) => [path, body])).toEqual([
      ['제1조', '글'],
      ['별표 1', '[별표 1]\n표'],
      ['별표 2', '[별표 2]\n별'],
    ])
    const parsed = await service.parseAnnexes({
      law: {kind: '자치법규'},
      provisions: contents.map(toProvision),
    } as unknown as EmbedTarget)
    expect(parsed).toMatchObject([
      {path: '별표 1', text: '[별표 1]\n표', source: 'TXT', issues: []},
      {path: '별표 2', text: '[별표 2]\n별', source: 'TXT', issues: []},
    ])
  })
})
