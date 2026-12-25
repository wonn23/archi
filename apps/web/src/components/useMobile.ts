import {useSyncExternalStore} from 'react'

const MOBILE_QUERY = '(max-width: 840px)'
const subscribeMobile = (onChange: () => void) => {
  const media = window.matchMedia(MOBILE_QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}
const isMobile = () => window.matchMedia(MOBILE_QUERY).matches

export const useMobile = () =>
  useSyncExternalStore(subscribeMobile, isMobile, () => false)
