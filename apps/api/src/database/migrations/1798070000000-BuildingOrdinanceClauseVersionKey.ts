import {type MigrationInterface, type QueryRunner, TableIndex} from 'typeorm'

const TABLE = 'building_ordinance_clause'
const INDEX = 'building_ordinance_clause_version_uq'
const OLD_COLUMNS = [
  'jurisdiction',
  'effectiveFrom',
  'article',
  'metric',
  'kind',
]
const NEW_COLUMNS = [
  'jurisdiction',
  'officialId',
  'effectiveFrom',
  'article',
  'metric',
  'kind',
]

/**
 * 한 지자체의 건축조례와 도시·군계획조례가 시행일·조 번호까지 같을 수 있어 유니크 키에 자치법규일련번호를 더한다.
 * 개발 DB는 DB_SYNC로 이미 바뀌었을 수 있어 같으면 넘어간다.
 */
export class BuildingOrdinanceClauseVersionKey1798070000000 implements MigrationInterface {
  name = 'BuildingOrdinanceClauseVersionKey1798070000000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await this.replaceIndex(queryRunner, NEW_COLUMNS)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await this.replaceIndex(queryRunner, OLD_COLUMNS)
  }

  private async replaceIndex(queryRunner: QueryRunner, columnNames: string[]) {
    const table = await queryRunner.getTable(TABLE)
    const index = table?.indices.find(({name}) => name === INDEX)
    const same =
      index?.columnNames.length === columnNames.length &&
      columnNames.every((column) => index.columnNames.includes(column))
    if (!table || same) return
    if (index) await queryRunner.dropIndex(table, index)
    await queryRunner.createIndex(
      table,
      new TableIndex({name: INDEX, columnNames, isUnique: true}),
    )
  }
}
