import type {ProvisionFile} from '@/law/entities/provision-text.entity'
import {describe, expect, it} from 'vitest'
import {
  findMissingContent,
  isAnnex,
  isReadFromFile,
  toReadingPlans,
} from './parsed-annex'

const toFile = (format: string): ProvisionFile => ({
  format,
  url: '',
  storagePath: `별표 1.${format}`,
  sha256: '',
})

describe('toReadingPlans', () => {
  it('법령은 형식이 다른 같은 별표라 HWPX, HWP, PDF 순서로 하나씩 읽는다', () => {
    const plans = toReadingPlans('법령', ['PDF', 'HWP', 'HWPX'].map(toFile))
    expect(plans.map((files) => files.map(({format}) => format))).toEqual([
      ['HWPX'],
      ['HWP'],
      ['PDF'],
    ])
  })

  it('자치법규는 서로 다른 파일이라 올린 순서대로 모두 읽는다', () => {
    const files = ['HWP', 'HWPX'].map(toFile)
    expect(toReadingPlans('자치법규', files)).toEqual([files])
    expect(toReadingPlans('자치법규', [])).toEqual([])
  })
})

describe('findMissingContent', () => {
  it('표를 읽는 순서나 선 문자가 달라도 글자가 모두 있으면 괜찮다', () => {
    const body = '│시설물  │설치기준│\n│위락시설│100㎡당 1대│'
    const text =
      '<table><tr><td>위락시설 시설물</td><td>100㎡당 1대 설치기준</td></tr></table>'
    expect(findMissingContent({title: '', body}, text)).toBeNull()
  })

  it('DB 본문의 글자가 파일에 많이 없으면 알린다', () => {
    const annex = {title: '', body: '위락시설은 백제곱미터당 한 대'}
    expect(findMissingContent(annex, '위락시설은')).toContain('파일에 없습니다')
  })

  it('본문이 없으면 제목뿐이거나 그림에 비해 글이 적은 별표를 알린다', () => {
    const annex = {title: '[별표 4] 주차방법', body: ''}
    expect(findMissingContent(annex, '[별표 4] 주차방법')).toContain('제목')
    expect(
      findMissingContent(annex, '[별표 4] 주차방법\n평행주차\n[그림]'),
    ).toContain('그림')
    expect(findMissingContent(annex, '[별표 4] 삭제')).toBeNull()
    expect(
      findMissingContent(annex, '[별표 4] 주차방법 평행주차 2미터 이상'),
    ).toBeNull()
  })
})

describe('isAnnex', () => {
  it('별표 자리만 고른다', () => {
    const paths = ['제1조', '별표 1의2', '부칙'].filter((path) =>
      isAnnex({path}),
    )
    expect(paths).toEqual(['별표 1의2'])
  })
})

describe('isReadFromFile', () => {
  it('별첨 같은 자리와 글 없이 파일만 있는 본문은 파일에서 읽는다', () => {
    const file = {format: 'HWPX', url: '', storagePath: '', sha256: ''}
    const isRead = (path: string, body: string, hasFile: boolean) =>
      isReadFromFile({path, body, files: hasFile ? [file] : []})
    expect(isRead('별첨 1', '글', true)).toBe(true)
    expect(isRead('부록 1', '글', false)).toBe(true)
    expect(isRead('본문', '', true)).toBe(true)
    // 그림이 든 조문은 글이 있어 그대로 쓴다
    expect(isRead('제1조', '[그림 1]', true)).toBe(false)
    expect(isRead('부칙', '글', false)).toBe(false)
  })
})
