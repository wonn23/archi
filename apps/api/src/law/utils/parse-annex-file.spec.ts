import {AnnexParseError} from '@/common/errors/law.error'
import {markdownToHwpx} from 'kordoc'
import {describe, expect, it} from 'vitest'
import {parseAnnexFile} from './parse-annex-file'

describe('parseAnnexFile', () => {
  it('HWPX의 글과 표를 읽는다', async () => {
    const hwpx = await markdownToHwpx(
      '부설주차장 설치기준\n\n| 시설물 | 설치기준 |\n| --- | --- |\n| 위락시설 | 100㎡당 1대 |',
    )
    const text = await parseAnnexFile('HWPX', Buffer.from(hwpx))
    expect(text).toContain('부설주차장 설치기준')
    expect(text).toContain('| 위락시설 | 100㎡당 1대 |')
  })

  it('EUC-KR 텍스트 파일을 읽는다', async () => {
    // "별표"
    const bytes = Buffer.from([0xba, 0xb0, 0xc7, 0xa5, 0x0d, 0x0a])
    expect(await parseAnnexFile('TXT', bytes)).toBe('별표')
  })

  it('그림이나 빈 파일, 깨진 파일은 오류로 알린다', async () => {
    const broken = Buffer.from('깨진 파일')
    for (const [format, bytes] of [
      ['JPG', broken],
      ['TXT', Buffer.from(' \r\n')],
      ['HWP', broken],
    ] as const) {
      await expect(parseAnnexFile(format, bytes)).rejects.toBeInstanceOf(
        AnnexParseError,
      )
    }
  })
})
