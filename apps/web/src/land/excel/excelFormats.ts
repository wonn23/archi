import {uniq} from '@/land/landFormat'
export const numberFormat = (label: string | number) =>
  label === '지상 층수' ? '0' : '#,##0.00##'
export const lines = (...values: (string | null | undefined)[]) =>
  uniq(values.filter((v): v is string => !!v)).join('\n')
export const area = (v?: string | null) => (v == null ? '' : v + '㎡')
export const draftNote = (draft?: boolean) => (draft ? '원문 확인 전' : '')
