import {useLayoutEffect} from 'react'
import {sameSite, useReviewSession} from './reviewSession'

export const useReviewScroll = () => {
  useLayoutEffect(() => {
    const {address, scroll} = useReviewSession.getState()
    if (!address) return
    // 원자료가 늦게 도착하면 문서가 충분히 길어진 뒤 다시 맞춘다.
    const observer = new ResizeObserver(() => restore())
    const stop = () => observer.disconnect()
    const restore = () => {
      window.scrollTo(0, scroll)
      if (window.scrollY >= scroll - 1) stop()
    }
    observer.observe(document.body)
    restore()
    const timer = window.setTimeout(stop, 5000)
    const save = () => {
      const current = useReviewSession.getState().address
      if (current && sameSite(current, address)) {
        useReviewSession.setState({scroll: Math.max(0, window.scrollY)})
      }
    }
    window.addEventListener('pagehide', save)
    window.addEventListener('wheel', stop)
    window.addEventListener('touchstart', stop)
    window.addEventListener('keydown', stop)
    return () => {
      save()
      stop()
      window.clearTimeout(timer)
      window.removeEventListener('pagehide', save)
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchstart', stop)
      window.removeEventListener('keydown', stop)
    }
  }, [])
}
