import {useEffect, useEffectEvent, useRef} from 'react'

/** 창 높이에도 의존하는 경우에만 최초 측정과 창 크기 변경을 함께 구독한다. */
export const useElementResize = <T extends HTMLElement>(
  onResize: (element: T, entry?: ResizeObserverEntry) => void,
  watchViewport = false,
) => {
  const ref = useRef<T>(null)
  const measure = useEffectEvent(onResize)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => measure(element, entry))
    const onWindowResize = () => measure(element)
    observer.observe(element)
    if (watchViewport) {
      window.addEventListener('resize', onWindowResize)
      onWindowResize()
    }
    return () => {
      observer.disconnect()
      if (watchViewport) window.removeEventListener('resize', onWindowResize)
    }
  }, [watchViewport])

  return ref
}
