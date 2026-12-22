import {isEqual} from 'lodash'
import {useEffect, useState} from 'react'

/** 입력이 멈춘 뒤의 값. 숫자를 한 글자씩 칠 때마다 조회하지 않게 한다. */
export const useDebouncedValue = <T>(value: T, delayMs = 500): T => {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    if (isEqual(value, debounced)) return
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, debounced, delayMs])
  return debounced
}
