/**
 * 문장 전체를 감싼 바깥 괄호 한 쌍을 벗긴다. '(아파트는 300퍼센트 이하로 한다.)' → '아파트는 300퍼센트 이하로 한다.'
 * 여는 괄호가 맨 끝 닫는 괄호와 짝일 때만 벗기고, 문장 안의 괄호는 그대로 둔다.
 */
export const stripOuterParentheses = (text: string): string => {
  const trimmed = text.trim()
  if (!trimmed.startsWith('(') || !trimmed.endsWith(')')) return trimmed
  let depth = 0
  for (let index = 0; index < trimmed.length; index += 1) {
    const char = trimmed[index]
    if (char === '(') depth += 1
    if (char === ')') depth -= 1
    // 맨 끝보다 먼저 깊이가 0이 되면 첫 괄호는 끝 괄호와 짝이 아니다
    if (depth === 0 && index < trimmed.length - 1) return trimmed
  }
  return trimmed.slice(1, -1).trim()
}
