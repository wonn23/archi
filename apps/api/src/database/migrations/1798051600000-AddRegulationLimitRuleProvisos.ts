import type {MigrationInterface, QueryRunner} from 'typeorm'

/** 규칙에 안내로만 보여 주는 단서를 더한다. 값은 시드(seed:regulation-limits)가 채운다. 개발 DB는 DB_SYNC로 이미 만들어졌을 수 있어 있으면 넘어간다. */
export class AddRegulationLimitRuleProvisos1798051600000 implements MigrationInterface {
  name = 'AddRegulationLimitRuleProvisos1798051600000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "regulation_limit_rule"
            ADD COLUMN IF NOT EXISTS "provisos" jsonb NOT NULL DEFAULT '[]'
        `)
    await queryRunner.query(`
            COMMENT ON COLUMN "regulation_limit_rule"."provisos" IS '안내로만 보여 주는 단서 목록([{kind: 종류(한도변경, 적용제외), condition: 조건, maxPercent: 그때의 상한(%), sourceText: 단서 원문}]). 한도 계산과 산출 상태에는 쓰지 않는다'
        `)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "regulation_limit_rule" DROP COLUMN "provisos"
        `)
  }
}
