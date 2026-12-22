/** 오늘 날짜(한국 시간, YYYY-MM-DD) */
export const seoulToday = (): string =>
  new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Seoul'}).format(new Date())
