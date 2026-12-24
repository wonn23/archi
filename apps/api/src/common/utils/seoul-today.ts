import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(timezone)

/** 그 시각의 한국 날짜(YYYY-MM-DD) */
export const toSeoulDate = (date: Date): string =>
  dayjs(date).tz('Asia/Seoul').format('YYYY-MM-DD')

/** 오늘 날짜(한국 시간, YYYY-MM-DD) */
export const seoulToday = (): string => toSeoulDate(new Date())
