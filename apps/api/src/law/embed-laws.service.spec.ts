import {describe, expect, it} from 'vitest'
import type {EmbedTarget} from '@/law/utils/embed-target'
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
  it('시행 중인 법의 조문과 별표를 돌려주고 전체 자리는 뺀다', async () => {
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

    const target = await service.findEmbedTargets({name: '건축법'})

    expect(target?.provisions.map(({path}) => path)).toEqual([
      '제1조',
      '별표 1',
    ])
  })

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
    const service = new EmbedLawsService(
      {} as LawQueryService,
      {
        readBytes: async (path: string) => contents[path]!,
      } as unknown as LawFileStoreService,
    )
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
})
