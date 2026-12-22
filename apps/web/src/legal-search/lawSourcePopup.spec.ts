import type {MouseEvent} from 'react'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {openLawSourcePopup} from './lawSourcePopup'

const HREF = 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1'

const click = (popup: {focus: () => void} | null, keys = {}) => {
  const open = vi.fn(() => popup)
  vi.stubGlobal('window', {
    open,
    screen: {availWidth: 1440, availHeight: 700},
    screenX: 0,
    screenY: 0,
    outerWidth: 1440,
  })
  const preventDefault = vi.fn()
  openLawSourcePopup({
    currentTarget: {href: HREF},
    preventDefault,
    ...keys,
  } as unknown as MouseEvent<HTMLAnchorElement>)
  return {open, preventDefault}
}

describe('openLawSourcePopup', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('원문을 화면 크기에 맞춘 창으로 열고 새 탭은 열지 않는다', () => {
    const focus = vi.fn()
    const {open, preventDefault} = click({focus})
    expect(open).toHaveBeenCalledWith(
      HREF,
      'archi-law-source',
      expect.stringContaining('width=1000,height=620,left=220,top=80'),
    )
    expect(preventDefault).toHaveBeenCalled()
    expect(focus).toHaveBeenCalled()
  })

  it('팝업이 차단되면 링크가 원래대로 새 탭에서 열리게 둔다', () => {
    expect(click(null).preventDefault).not.toHaveBeenCalled()
  })

  it('⌘를 누르고 누르면 창을 열지 않는다', () => {
    expect(click(null, {metaKey: true}).open).not.toHaveBeenCalled()
  })
})
