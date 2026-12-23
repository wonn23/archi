import {Table, type MigrationInterface, type QueryRunner} from 'typeorm'

const TABLE = 'height_regulation_snapshot'

/** 법제처에서 받은 층수·높이 조문을 남겨 두는 테이블을 만든다. 개발 DB는 DB_SYNC로 이미 만들어졌을 수 있어 있으면 넘어간다. */
export class CreateHeightRegulationSnapshot1798080000000 implements MigrationInterface {
  name = 'CreateHeightRegulationSnapshot1798080000000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: TABLE,
        columns: [
          {
            name: 'snapshotKey',
            type: 'varchar',
            length: '128',
            isPrimary: true,
            comment:
              '조문을 가리키는 키(예: "law:건축법:60", "ordinance:경상북도 김천시")',
          },
          {
            name: 'payload',
            type: 'json',
            comment:
              '법제처에서 마지막으로 받은 조문. 법제처가 응답하지 않을 때 대신 보여 준다',
          },
          {
            name: 'fetchedAt',
            type: 'datetime',
            comment: '법제처에서 받은 일시',
          },
        ],
      }),
      true,
    )
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable(TABLE)
  }
}
