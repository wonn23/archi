import type {MigrationInterface, QueryRunner} from 'typeorm'

type Column =
  | 'itemKey'
  | 'uses'
  | 'isFallback'
  | 'distanceM'
  | 'minFloorAreaSqm'
  | 'excludedZones'
  | 'conditions'
  | 'notes'

interface RuleFix {
  jurisdiction: string
  effectiveFrom: string
  itemKeys: string[]
  before: Partial<Record<Column, unknown>>
  after: Partial<Record<Column, unknown>>
}

const JSON_COLUMNS: string[] = ['uses', 'excludedZones', 'conditions', 'notes']

const ULLEUNG = {jurisdiction: '경상북도 울릉군', effectiveFrom: '2022-12-30'}

const ulleungValues = (building: '공장' | '창고') => ({
  before: {
    excludedZones: ['일반공업지역'],
    conditions: [],
    notes: [
      `별표가 일반공업지역의 ${building === '공장' ? '공장을' : '창고를'} 제외하면서 일반공업지역의 거리도 적고 있습니다. 조례를 확인하세요.`,
    ],
  },
  after: {
    excludedZones: ['전용공업지역', '일반공업지역'],
    conditions: [
      {
        kind: '산업단지',
        label: '산업단지',
        effect: '맞으면제외',
        minFloors: null,
      },
    ],
    notes: [
      `별표 원문은 일반공업지역만 제외하지만, 사용자 확인에 따라 전용공업지역과 산업단지의 ${building}도 제외합니다.`,
    ],
  },
})

const ANYANG = {jurisdiction: '경기도 안양시', effectiveFrom: '2024-12-31'}
const ANYANG_NOTES_BEFORE = [
  '조례 별표의 거리 칸에 "3m(4m)"로 적혀 있습니다. 4m가 적용되는 경우를 확인하세요.',
]
const ANYANG_NOTES_AFTER = [
  '별표의 "3미터 이상 (4미터 이상)"은 사용자 확인에 따라 다중이용 건축물 3m, 해당 용도 바닥면적 1만㎡ 이상 4m로 적용합니다.',
]

const BOSEONG = {
  jurisdiction: '전남광주통합특별시 보성군',
  effectiveFrom: '2026-08-04',
}
const BOSEONG_NOTES = [
  '조례가 "다중이 이용하는 건축물"의 용도를 적지 않아 건축법 시행령 제2조제17호의 다중이용 건축물 정의를 적용한 해석입니다. 보성군에 확인하세요.',
]

/** 라목 한 행을 용도별로 나눈다. 저장된 행은 첫 행(여객용 운수시설)이 되고 나머지는 시드가 넣는다. */
const boseongPublicBuilding = (itemKey: string): RuleFix => ({
  ...BOSEONG,
  itemKeys: [itemKey],
  before: {
    itemKey,
    uses: [],
    isFallback: true,
    conditions: [
      {
        kind: '해석',
        label: '다중이 이용하는 건축물',
        effect: '맞으면적용',
        minFloors: null,
      },
    ],
    notes: [],
  },
  after: {
    itemKey: `${itemKey}-1`,
    uses: ['운수시설'],
    isFallback: false,
    conditions: [
      {
        kind: '기타',
        label: '여객용 시설',
        effect: '맞으면적용',
        minFloors: null,
      },
    ],
    notes: BOSEONG_NOTES,
  },
})

/** 고친 시드에 새로 생긴 행. 시드가 넣고, 되돌릴 때 뺀다. */
const ADDED_ROWS = [
  {
    ...ANYANG,
    itemKeys: ['제1호다목-5', '제1호다목-6', '제1호다목-7', '제1호다목-8'],
  },
  {
    ...BOSEONG,
    itemKeys: ['제1호라목-2', '제1호라목-3', '제2호라목-2', '제2호라목-3'],
  },
]

const FIXES: RuleFix[] = [
  boseongPublicBuilding('제1호라목'),
  boseongPublicBuilding('제2호라목'),
  {
    ...BOSEONG,
    itemKeys: ['제1호바목 1번째', '제2호바목 1번째'],
    before: {notes: []},
    after: {notes: BOSEONG_NOTES},
  },
  {
    ...ANYANG,
    itemKeys: ['제1호다목-1', '제1호다목-2', '제1호다목-3'],
    before: {minFloorAreaSqm: '10000', notes: ANYANG_NOTES_BEFORE},
    after: {minFloorAreaSqm: '5000', notes: ANYANG_NOTES_AFTER},
  },
  {
    ...ANYANG,
    itemKeys: ['제1호다목-4'],
    before: {notes: ANYANG_NOTES_BEFORE},
    after: {notes: ANYANG_NOTES_AFTER},
  },
  {
    jurisdiction: '경상남도 거제시',
    effectiveFrom: '2026-11-12',
    itemKeys: ['제2호가목'],
    before: {distanceM: null, notes: []},
    after: {
      distanceM: '1',
      notes: [
        '별표 원문은 "미터 이상"으로만 적어 거리 숫자가 빠져 있습니다. 사용자 확인에 따라 1m로 적용합니다.',
      ],
    },
  },
  {
    jurisdiction: '강원특별자치도 속초시',
    effectiveFrom: '2025-10-15',
    itemKeys: ['제1호나목-1', '제1호나목-2'],
    before: {minFloorAreaSqm: '50', notes: []},
    after: {
      minFloorAreaSqm: '500',
      notes: [
        '별표 원문은 "50제곱미터 이상"이지만 500의 오기로 보아, 사용자 확인에 따라 500㎡ 이상에 적용합니다.',
      ],
    },
  },
  {
    ...ULLEUNG,
    itemKeys: ['제1호가목', '제2호가목'],
    ...ulleungValues('공장'),
  },
  {...ULLEUNG, itemKeys: ['제1호나목'], ...ulleungValues('창고')},
]

/**
 * 조례 원문의 숫자가 빠졌거나 잘못 적힌 거제시·속초시·울릉군과, 괄호로 두 거리를 적은 안양시, 용도를 적지 않은 보성군의 대지 안의 공지 기준을 사용자가 확인한 값으로 고친다.
 * 시드는 이미 있는 행을 고치지 않으므로 저장된 행은 여기서 고친다. 새로 생긴 행은 시드가 넣는다. 원문(facilityText, criteriaText, sourceText)은 그대로 둔다.
 */
export class ApplyConfirmedSetbackRules1798133000000 implements MigrationInterface {
  name = 'ApplyConfirmedSetbackRules1798133000000'

  async up(queryRunner: QueryRunner): Promise<void> {
    for (const fix of FIXES) await this.apply(queryRunner, fix, fix.after)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    for (const fix of FIXES) await this.apply(queryRunner, fix, fix.before)
    for (const {jurisdiction, effectiveFrom, itemKeys} of ADDED_ROWS)
      await queryRunner.query(
        `DELETE FROM "setback_rule" WHERE "jurisdiction" = $1 AND "effectiveFrom" = $2 AND "itemKey" = ANY($3)`,
        [jurisdiction, effectiveFrom, itemKeys],
      )
  }

  private async apply(
    queryRunner: QueryRunner,
    fix: RuleFix,
    values: RuleFix['after'],
  ): Promise<void> {
    const {jurisdiction, effectiveFrom} = fix
    const itemKeys =
      values === fix.before && fix.after.itemKey
        ? [fix.after.itemKey]
        : fix.itemKeys
    const entries = Object.entries(values)
    const assignments = entries.map(
      ([column], index) => `"${column}" = $${index + 4}`,
    )
    await queryRunner.query(
      `
            UPDATE "setback_rule"
            SET ${assignments.join(', ')}
            WHERE "jurisdiction" = $1
                AND "effectiveFrom" = $2
                AND "itemKey" = ANY($3)
        `,
      [
        jurisdiction,
        effectiveFrom,
        itemKeys,
        ...entries.map(([column, value]) =>
          JSON_COLUMNS.includes(column) ? JSON.stringify(value) : value,
        ),
      ],
    )
  }
}
