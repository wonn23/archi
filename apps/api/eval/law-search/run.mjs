/**
 * 정답을 아는 질문으로 법 조각 검색을 시험한다. 개발 서버와 Ollama가 켜져 있어야 한다.
 * 실행: node apps/api/eval/law-search/run.mjs [결과를 저장할 JSON 파일]
 */
import {readFile, writeFile} from 'node:fs/promises'

const API_URL = process.env.API_URL ?? 'http://localhost:8000'
const LIMIT = 50

// 한꺼번에 보내는 질문 수
const CONCURRENCY = 4

// 조건을 하나씩 더해 순위가 얼마나 좋아지는지 견준다. '의미만'과 '키워드만'은 기본인 '함께'와 견준다
const MODES = {
  '거르지 않음': () => ({}),
  의미만: () => ({mode: '의미'}),
  키워드만: () => ({mode: '키워드'}),
  지역: ({regionCode}) => regionCode && {regionCode},
  '지역+조례만': ({regionCode}) => regionCode && {regionCode, kind: '자치법규'},
  '법 이름': ({lawName}) => lawName && {lawName},
}

const search = async (question, filter) => {
  const query = new URLSearchParams({question, limit: LIMIT, ...filter})
  const response = await fetch(`${API_URL}/api/law/chunks/search?${query}`)
  const body = await response.json()
  if (!response.ok) throw new Error(`${question}: ${JSON.stringify(body)}`)
  return body
}

const rankOf = (found, places) =>
  found.find(({lawName, path, content}) =>
    places.some((place) => {
      const isSamePlace = place.lawName === lawName && place.path === path
      return isSamePlace && content.includes(place.contains ?? '')
    }),
  )?.rank ?? null

const summarize = (ranks) => {
  const within = (limit) =>
    ranks.filter((rank) => rank !== null && rank <= limit).length
  return {
    질문: ranks.length,
    '1위': within(1),
    '5위 안': within(5),
    '10위 안': within(10),
  }
}

const questions = JSON.parse(
  await readFile(new URL('./questions.json', import.meta.url), 'utf8'),
)
const jobs = questions.flatMap((item) =>
  Object.entries(MODES).flatMap(([mode, toFilter]) => {
    const filter = toFilter(item)
    return filter ? [{item, mode, filter}] : []
  }),
)
const run = async ({item, mode, filter}) => {
  const {id, group, question, answers, similar} = item
  const isUnanswerable = answers.length === 0
  const found = await search(question, filter)
  const isAdditional = group === '추가질문'
  // 복합 질문은 첫 적중 순위와 함께 각 근거의 검색 누락도 확인한다.
  const evidenceRanks = isAdditional
    ? answers.map((place) => ({...place, rank: rankOf(found, [place])}))
    : undefined
  return {
    id,
    group,
    question,
    mode,
    evidenceRanks,
    rank: isUnanswerable ? null : rankOf(found, answers),
    // 다른 지역 조례나 위아래 법의 같은 내용까지 맞는 것으로 볼 때의 순위
    looseRank: isUnanswerable ? null : rankOf(found, [...answers, ...similar]),
    topScore: found[0]?.score ?? null,
    top: found
      .slice(0, 5)
      .map(({lawName, path, score}) => `${lawName} ${path} (${score})`),
  }
}
const results = []
for (let start = 0; start < jobs.length; start += CONCURRENCY) {
  const batch = jobs.slice(start, start + CONCURRENCY)
  results.push(...(await Promise.all(batch.map(run))))
}

// 기존 순위와 비교할 수 있도록 후속 평가 묶음은 따로 집계한다.
const answerable = results.filter(
  ({group}) => !['답없음', '묶음별표', '추가질문'].includes(group),
)
const plain = answerable.filter(({mode}) => mode === '거르지 않음')
const groups = [...new Set(plain.map(({group}) => group))]
console.log('거르지 않고 찾은 순위')
console.table(
  Object.fromEntries(
    [...groups, '전체'].map((name) => [
      name,
      summarize(
        plain
          .filter(({group}) => name === '전체' || group === name)
          .map(({rank}) => rank),
      ),
    ]),
  ),
)
console.log('검색 방식별 전체 순위')
console.table(
  Object.fromEntries(
    Object.entries({
      의미만: '의미만',
      키워드만: '키워드만',
      함께: '거르지 않음',
    }).map(([name, mode]) => [
      name,
      summarize(
        answerable
          .filter((result) => result.mode === mode)
          .map(({rank}) => rank),
      ),
    ]),
  ),
)
const COMPARISONS = [
  ['지역', '지역있음'],
  ['지역', '대지지역'],
  ['지역+조례만', '대지지역'],
  ['법 이름', '기존질문'],
  ['법 이름', '단계혼동'],
  ['법 이름', '조번호'],
]
for (const [mode, group] of COMPARISONS) {
  const filtered = answerable.filter(
    (result) => result.mode === mode && result.group === group,
  )
  const ids = new Set(filtered.map(({id}) => id))
  const before = plain.filter(({id}) => ids.has(id))
  console.log(`${group}: '${mode}'(으)로 걸렀을 때`)
  console.table({
    '거르기 전': summarize(before.map(({rank}) => rank)),
    '거른 뒤': summarize(filtered.map(({rank}) => rank)),
  })
}
console.log('추가질문 · 검색 방식별 근거 순위')
for (const {id, question, mode, evidenceRanks} of results) {
  if (!evidenceRanks) continue
  console.log(`${id} [${mode}] ${question}`)
  for (const {lawName, path, contains, rank} of evidenceRanks) {
    const position = rank === null ? `${LIMIT}위 밖` : `${rank}위`
    console.log(`  ${lawName} ${path} (${contains}) → ${position}`)
  }
}
console.log('여러 별표가 한 파일로 묶인 조례')
for (const {group, mode, question, rank} of results) {
  const isBundled = group === '묶음별표' && mode === '지역+조례만'
  if (isBundled) console.log(`${question}: ${rank ?? `${LIMIT}위 밖`}`)
}
console.log('거르지 않았을 때 1위가 아닌 질문')
for (const {id, question, rank, looseRank, top} of plain) {
  if (rank === 1) continue
  console.log(
    `${id} ${question}\n  정답 ${rank ?? `${LIMIT}위 밖`}위, 비슷한 조문까지 보면 ${looseRank ?? '-'}위`,
  )
  for (const line of top) console.log(`    ${line}`)
}
console.log('답이 없는 질문의 1위')
for (const {id, mode, question, top} of results) {
  const isPlain = mode === '거르지 않음'
  if (id.startsWith('없음') && isPlain)
    console.log(`${id} ${question} → ${top[0]}`)
}

const [, , outputPath] = process.argv
if (outputPath) await writeFile(outputPath, JSON.stringify(results, null, 2))
