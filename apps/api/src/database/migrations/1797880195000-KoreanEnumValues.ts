import type {MigrationInterface, QueryRunner} from 'typeorm'
import {DatabaseMigrationError} from '@/common/errors/database.error'

/** 컬럼별 영문 저장값 → 한글 저장값. 영문과 한글이 1:1이라 유일 인덱스와 충돌하지 않는다. */
const STATUS_OF_LAW = {HISTORY: '연혁', SCHEDULED: '시행예정', CURRENT: '현행'}
const STATUS_OF_ORDINANCE = {CURRENT: '현행', HISTORY: '연혁'}
const VERIFICATION = {
  DRAFT: '초안',
  SOURCE_CHECKED: '원문대조',
  APPROVED: '승인',
  REJECTED: '폐기',
}
const EXTRACTED_BY = {MANUAL: '수동'}
const CLAUSE_METRIC = {
  NORTH_SETBACK: '정북일조이격',
  ADJACENT_WINDOW_DISTANCE: '채광창이격',
  APARTMENT_SPACING: '인동거리',
  MAX_FLOORS: '최고층수',
  MAX_HEIGHT_M: '최고높이',
  STREET_BLOCK_MAX_HEIGHT: '가로구역최고높이',
  LIGHTING_HEIGHT_RATIO: '채광높이비율',
}

const COLUMNS: Array<{
  table: string
  column: string
  values: Record<string, string>
}> = [
  {table: 'laws', column: 'status', values: STATUS_OF_LAW},
  {table: 'ordinances', column: 'status', values: STATUS_OF_ORDINANCE},
  {
    table: 'regulation_limit_rule',
    column: 'metric',
    values: {BUILDING_COVERAGE: '건폐율', FLOOR_AREA_RATIO: '용적률'},
  },
  {
    table: 'regulation_limit_rule',
    column: 'authorityLevel',
    values: {DECREE: '시행령', ORDINANCE: '조례'},
  },
  {
    table: 'regulation_limit_rule',
    column: 'conditionFlag',
    values: {
      GROWTH_MANAGEMENT_PLAN_AREA: '성장관리계획구역',
      SEOUL_DOWNTOWN: '서울도심',
      BUILDING_USE: '건축물용도',
      SITE_AREA: '대지면적',
      SEJONG_RELEASED_AREA: '세종해제지역',
    },
  },
  {
    table: 'regulation_limit_rule',
    column: 'verificationStatus',
    values: VERIFICATION,
  },
  {
    table: 'regulation_limit_rule',
    column: 'extractedBy',
    values: EXTRACTED_BY,
  },
  {
    table: 'building_ordinance_clause',
    column: 'kind',
    values: {
      LIMIT: '한도',
      ALT_LIMIT: '조건부한도',
      EXEMPT: '적용제외',
      SCOPE: '적용대상',
      DEFER: '위임',
      PROCEDURE: '절차',
      UNSTRUCTURED: '미구조화',
    },
  },
  {
    table: 'building_ordinance_clause',
    column: 'obligation',
    values: {MUST: '필수', MAY: '재량'},
  },
  {
    table: 'building_ordinance_clause',
    column: 'metric',
    values: CLAUSE_METRIC,
  },
  {
    table: 'building_ordinance_clause',
    column: 'verificationStatus',
    values: VERIFICATION,
  },
  {
    table: 'building_ordinance_clause',
    column: 'extractedBy',
    values: EXTRACTED_BY,
  },
]

/** 컬럼 값을 from → to로 바꾼다. 목록에 없는 값(이미 한글이거나 'AI')은 그대로 둔다. */
const convertColumn = async (
  queryRunner: QueryRunner,
  {table, column, values}: (typeof COLUMNS)[number],
  reverse: boolean,
) => {
  const pairs = Object.entries(values).map(([english, korean]) =>
    reverse ? [korean, english] : [english, korean],
  )
  const cases = pairs.map(() => 'WHEN ? THEN ?').join(' ')
  await queryRunner.query(
    `UPDATE \`${table}\` SET \`${column}\` = CASE \`${column}\` ${cases} ELSE \`${column}\` END`,
    pairs.flat(),
  )
}

/** effect JSON의 notApplied 목록에는 제한 항목(metric) 값이 들어 있어 같이 바꾼다. */
const convertEffect = async (queryRunner: QueryRunner, reverse: boolean) => {
  for (const [english, korean] of Object.entries(CLAUSE_METRIC)) {
    const [from, to] = reverse ? [korean, english] : [english, korean]
    await queryRunner.query(
      'UPDATE `building_ordinance_clause` SET `effect` = REPLACE(`effect`, ?, ?) WHERE `effect` IS NOT NULL',
      [`"${from}"`, `"${to}"`],
    )
  }
}

/** 영문 대문자 코드(약어 'AI'는 그대로 둔다)로 보이는 값 */
const ENGLISH_CODE = '^[A-Z][A-Z_0-9]+$'

/**
 * 변환표에 없어 영어로 남은 값이 있는지 본다. 있으면 오류를 던져 트랜잭션을 되돌린다.
 * CASE의 ELSE가 모르는 값을 그대로 두므로, 확인하지 않으면 값이 어긋난 채 성공으로 끝난다.
 */
const assertNoEnglishLeft = async (queryRunner: QueryRunner) => {
  const left: string[] = []
  for (const {table, column} of COLUMNS) {
    const rows: Array<Record<string, string>> = await queryRunner.query(
      `SELECT DISTINCT \`${column}\` AS value FROM \`${table}\` WHERE \`${column}\` REGEXP ? AND \`${column}\` <> 'AI'`,
      [ENGLISH_CODE],
    )
    left.push(...rows.map(({value}) => `${table}.${column}=${value}`))
  }
  DatabaseMigrationError.assert(
    left.length === 0,
    `변환표에 없는 영문 값이 남았습니다: ${left.join(', ')}`,
  )
}

/**
 * DB에 영어로 저장하던 enum성 값(status, metric, kind 등)을 한글로 바꾼다.
 * 이 마이그레이션을 먼저 실행한 뒤 새 코드를 배포해야 한다. 순서가 바뀌면 새 코드가 한글 값으로 조회해 규칙을 하나도 찾지 못한다.
 */
export class KoreanEnumValues1797880195000 implements MigrationInterface {
  name = 'KoreanEnumValues1797880195000'

  async up(queryRunner: QueryRunner): Promise<void> {
    for (const column of COLUMNS)
      await convertColumn(queryRunner, column, false)
    await convertEffect(queryRunner, false)
    // ALTER는 암묵적으로 커밋되므로 되돌릴 수 있는 UPDATE 단계에서 먼저 확인한다.
    await assertNoEnglishLeft(queryRunner)
    await queryRunner.query(
      "ALTER TABLE `building_ordinance_clause` ALTER COLUMN `verificationStatus` SET DEFAULT '초안'",
    )
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    for (const column of COLUMNS) await convertColumn(queryRunner, column, true)
    await convertEffect(queryRunner, true)
    await queryRunner.query(
      "ALTER TABLE `building_ordinance_clause` ALTER COLUMN `verificationStatus` SET DEFAULT 'DRAFT'",
    )
  }
}
