import type {Address} from '@archi/types'
import {useNavigate} from 'react-router'
import {startReview} from './reviewSession'

export const useSelectSite = (replace = false) => {
  const navigate = useNavigate()
  return (selected: Address) => {
    startReview(selected)
    void navigate('/land-review', {replace})
  }
}
