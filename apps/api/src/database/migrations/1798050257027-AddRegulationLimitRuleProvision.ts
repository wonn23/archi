import type {MigrationInterface, QueryRunner} from 'typeorm'

/**
 * 건폐율·용적률 규칙이 근거 조문(legal_provision)을 가리키게 한다. 값은 link:regulation-limits 명령이 채운다.
 * 개발 DB는 DB_SYNC로 이미 만들어졌을 수 있어 있으면 넘어간다. 외래키는 그래서 ADD COLUMN 안에 둔다.
 */
export class AddRegulationLimitRuleProvision1798050257027 implements MigrationInterface {
  name = 'AddRegulationLimitRuleProvision1798050257027'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "regulation_limit_rule"
            ADD COLUMN IF NOT EXISTS "provisionId" bigint CONSTRAINT "regulation_limit_rule_provision_fk" REFERENCES "legal_provision"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `)
    await queryRunner.query(`
            COMMENT ON COLUMN "regulation_limit_rule"."provisionId" IS '근거 조문(legal_provision.id). 수치를 확인한 그 버전의 조문을 가리킨다. 조문·시행일·원문이 모두 맞지 않아 연결하지 못했으면 null'
        `)
    await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "regulation_limit_rule_provision_idx" ON "regulation_limit_rule" ("provisionId")
        `)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP INDEX "public"."regulation_limit_rule_provision_idx"
        `)
    await queryRunner.query(`
            ALTER TABLE "regulation_limit_rule" DROP COLUMN "provisionId"
        `)
  }
}
