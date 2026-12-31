const RULER = /^\s*(?:[-*_]\s*){3,}$/
const TABLE_RULER = /^\s*\|?(?:\s*:?-{2,}:?\s*\|)+\s*(?::?-{2,}:?)?\s*$/
const HEADING = /^\s*#{1,6}\s+(.*)$/
const TABLE_ROW = /^\s*\|(.*)\|\s*$/
const QUOTE = /^\s*>\s?/

const withoutBold = (text: string): string => text.replaceAll('**', '')

const toPlainLine = (line: string): string => {
  const text = line.replace(QUOTE, '')
  const heading = HEADING.exec(text)?.[1]
  if (heading) return `**${withoutBold(heading).trim()}**`
  const row = TABLE_ROW.exec(text)?.[1]
  if (row === undefined) return text
  const cells = row.split('|').map((cell) => cell.trim())
  return `- ${cells.filter(Boolean).join(' · ')}`
}

/**
 * 표와 제목 기호를 화면이 보여 줄 수 있는 줄글, '- ' 목록, 굵은 글씨로 바꾼다.
 * 쓰지 말라고 지시해도 모델이 자주 쓴다.
 */
export const toPlainAnswer = (text: string): string =>
  text
    .split('\n')
    .filter((line) => !RULER.test(line) && !TABLE_RULER.test(line))
    .map(toPlainLine)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
