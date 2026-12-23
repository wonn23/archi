import type {MigrationInterface, QueryRunner} from 'typeorm'

/**
 * 조례의 status(현행, 연혁)를 isLatestPromulgated로 바꾼다. status는 법제처가 준 상태가 아니라 저장할 때 쓴 조회 조건(nw)이었고,
 * '현행'은 시행 중이 아니라 가장 최근에 공포된 버전이라는 뜻이었다.
 * 조례마다 하나만 true로 하므로, 같은 조례에 '현행'이 둘 이상이면 가장 늦게 공포된 것을 고른다.
 */
export class ReplaceOrdinanceStatusWithIsLatestPromulgated1798051700000 implements MigrationInterface {
  name = 'ReplaceOrdinanceStatusWithIsLatestPromulgated1798051700000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "ordinances"
            ADD COLUMN "isLatestPromulgated" boolean
        `)
    await queryRunner.query(`
            UPDATE "ordinances"
            SET "isLatestPromulgated" = "id" IN (
                SELECT DISTINCT ON ("ordinanceId") "id"
                FROM "ordinances"
                WHERE "status" = '현행'
                ORDER BY "ordinanceId", "promulgationDate" DESC, "ordinanceSerialNo"::bigint DESC
            )
        `)
    await queryRunner.query(`
            ALTER TABLE "ordinances"
            ALTER COLUMN "isLatestPromulgated" SET NOT NULL
        `)
    await queryRunner.query(`
            COMMENT ON COLUMN "ordinances"."isLatestPromulgated" IS '가장 최근에 공포된 버전인지. 시행 중이라는 뜻이 아니다. 시행 중인 버전은 시행일자로 고른다'
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX "ordinances_latest_promulgated_uq" ON "ordinances" ("ordinanceId")
            WHERE "isLatestPromulgated"
        `)
    await queryRunner.query(`
            ALTER TABLE "ordinances" DROP COLUMN "status"
        `)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "ordinances"
            ADD COLUMN "status" character varying(16)
        `)
    await queryRunner.query(`
            UPDATE "ordinances"
            SET "status" = CASE WHEN "isLatestPromulgated" THEN '현행' ELSE '연혁' END
        `)
    await queryRunner.query(`
            ALTER TABLE "ordinances"
            ALTER COLUMN "status" SET NOT NULL
        `)
    await queryRunner.query(`
            COMMENT ON COLUMN "ordinances"."status" IS '현행연혁코드(현행, 연혁). 법제처 기준이며 시행 중이라는 뜻이 아니다. 현행은 가장 최근에 공포된 버전이라 시행 전일 수 있으므로, 시행 중인 버전은 시행일자로 고른다'
        `)
    await queryRunner.query(`
            DROP INDEX "public"."ordinances_latest_promulgated_uq"
        `)
    await queryRunner.query(`
            ALTER TABLE "ordinances" DROP COLUMN "isLatestPromulgated"
        `)
  }
}
