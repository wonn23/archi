// 값이 입력됐는지 본다. undefined만 입력 안 함으로 보고, 빈 문자열과 null은 입력된 값으로 본다
export const isProvided = <T>(value: T | undefined): value is T =>
  value !== undefined
