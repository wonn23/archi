import {AnnexParseError} from '@/common/errors/law.error'
import {deflateRawSync} from 'node:zlib'
import {describe, expect, it} from 'vitest'
import {toArchive} from './archive.fixture'
import {readArchive} from './read-archive'

// '별표'를 EUC-KR로 적은 것
const EUC_KR_NAME = Buffer.from([0xba, 0xb0, 0xc7, 0xa5])

describe('readArchive', () => {
  it('UTF-8과 EUC-KR 이름의 파일을 풀고 폴더는 뺀다', () => {
    const archive = toArchive([
      {name: Buffer.from('폴더/'), data: Buffer.alloc(0), flags: 0x800},
      {
        name: Buffer.from('폴더/별표 1.hwp'),
        data: Buffer.from('가'),
        flags: 0x800,
      },
      {name: EUC_KR_NAME, data: Buffer.from('나'), flags: 0},
    ])
    expect(
      readArchive(archive).map(({name, bytes}) => [name, bytes.toString()]),
    ).toEqual([
      ['별표 1.hwp', '가'],
      ['별표', '나'],
    ])
  })

  it('ZIP이 아니거나 암호가 걸렸으면 실패한다', () => {
    expect(() => readArchive(deflateRawSync('글'))).toThrow(AnnexParseError)
    const locked = toArchive([
      {name: EUC_KR_NAME, data: Buffer.from('나'), flags: 1},
    ])
    expect(() => readArchive(locked)).toThrow('암호')
  })
})
