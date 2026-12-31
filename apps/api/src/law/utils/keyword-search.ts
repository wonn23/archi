import {sortBy, sumBy} from 'lodash'

export interface WordCount {
  word: string
  /** 이 낱말이 든 조각 수 */
  count: number
}

export interface KeywordPlan {
  /** 후보를 고를 낱말 */
  candidateWords: string[]
  /** 참이면 candidateWords가 모두 든 조각만, 거짓이면 하나라도 든 조각을 후보로 삼는다 */
  needsAll: boolean
  /** 후보의 점수를 매길 낱말과 비중. 드문 낱말일수록 크다 */
  words: string[]
  weights: number[]
}

// 점수를 매길 후보 수. 조각마다 낱말을 모두 풀어 세므로 후보가 많을수록 느리다.
// 전체 법(약 9만 5천 조각)으로 시험하니 3천 개부터는 모두 세는 방식과 앞 10개가 97% 같았고, 1천 5백 개에서는 80%로 떨어졌다
export const MAX_CANDIDATE_COUNT = 4000

/**
 * 키워드 검색에서 점수를 매길 후보를 정한다. '설치', '기준' 같은 흔한 낱말은 전체의 4분의 1이 넘는 조각에 있어
 * 드문 낱말부터 정한 수를 넘지 않을 때까지만 후보를 고르는 데 쓰고, 흔한 낱말은 점수를 매길 때만 쓴다.
 * 흔한 낱말뿐이면 그 낱말이 모두 든 조각만 보고, 그것도 많으면 찾지 않는다. 어느 조각에도 없는 낱말은 뺀다. 남는 낱말이 없으면 null
 */
export const planKeywordSearch = (
  counts: readonly WordCount[],
  totalCount: number,
): KeywordPlan | null => {
  const found = sortBy(
    counts.filter(({count}) => count > 0),
    'count',
  )
  if (found.length === 0) return null
  const rare = found.filter(
    (_, index) =>
      sumBy(found.slice(0, index + 1), 'count') <= MAX_CANDIDATE_COUNT,
  )
  const needsAll = rare.length === 0
  return {
    candidateWords: (needsAll ? found : rare).map(({word}) => word),
    needsAll,
    words: found.map(({word}) => word),
    weights: found.map(({count}) =>
      Math.log(1 + (totalCount - count + 0.5) / (count + 0.5)),
    ),
  }
}

/** 낱말마다 그 낱말이 든 조각 수와 전체 조각 수. 매개변수: 모델, 낱말 */
export const WORD_COUNT_SQL = `
  SELECT word,
    (SELECT count(*)::int FROM provision_chunk
      WHERE embedding_model = $1 AND words @> ARRAY[word]) AS count,
    (SELECT count(*)::int FROM provision_chunk
      WHERE embedding_model = $1) AS total
  FROM unnest($2::text[]) AS word
`

// 흔한 낱말이 모두 든 조각도 너무 많으면('건축물 설치') 한 줄도 주지 않는다. 글자로 가릴 수 없는 질문이라 의미 검색에 맡긴다
const TOO_COMMON_CONDITION = `AND (
        SELECT count(*) FROM provision_chunk
        WHERE embedding_model = $1 AND words @> $3::text[]
      ) <= ${MAX_CANDIDATE_COUNT}`

/**
 * 후보의 단어 점수(BM25)를 매겨 높은 순서로 준다. 드문 낱말이 많이 나올수록 높고, 긴 조각은 낱말이 많을 수밖에 없어 낮춘다.
 * PostgreSQL의 ts_rank는 드문 낱말인지를 보지 않아 쓰지 않는다. 평균 길이는 후보에서 낸다.
 * 매개변수: 모델, 버전, 후보 낱말, 낱말, 비중, 줄 수, 질문의 벡터, 부칙을 넣을지
 */
export const toKeywordSearchSql = (needsAll: boolean): string => `
  WITH candidate AS MATERIALIZED (
    SELECT chunk.id, chunk.words, cardinality(chunk.words) AS length,
      place.law_version_id, place.provision_id
    FROM provision_chunk chunk
    JOIN law_version_provision place ON place.text_id = chunk.text_id
    JOIN provision ON provision.id = place.provision_id
    WHERE chunk.embedding_model = $1
      AND place.law_version_id = ANY($2::bigint[])
      AND chunk.words ${needsAll ? '@>' : '&&'} $3::text[]
      ${needsAll ? TOO_COMMON_CONDITION : ''}
      AND ($8 OR provision.path NOT LIKE '부칙%')
  ),
  counted AS (
    SELECT id, law_version_id, provision_id, length, word, count(*) AS times
    FROM candidate, unnest(words) AS word
    WHERE word = ANY($4::text[])
    GROUP BY id, law_version_id, provision_id, length, word
  ),
  scored AS (
    SELECT id, law_version_id, provision_id,
      sum(weight * times * 2.2 / (times + 1.2 * (0.25 + 0.75 * length / average))) AS score
    FROM counted
    JOIN unnest($4::text[], $5::float8[]) AS weighted(word, weight) USING (word)
    CROSS JOIN (SELECT avg(length)::float8 AS average FROM candidate) AS lengths
    GROUP BY id, law_version_id, provision_id
    ORDER BY score DESC, id
    LIMIT $6
  )
  SELECT chunk.id, scored.law_version_id AS "lawVersionId", provision.path,
    text.title, chunk.seq, chunk.content, chunk.embedding <=> $7 AS distance
  FROM scored
  JOIN provision_chunk chunk ON chunk.id = scored.id
  JOIN provision ON provision.id = scored.provision_id
  JOIN provision_text text ON text.id = chunk.text_id
  ORDER BY scored.score DESC, chunk.id
`
