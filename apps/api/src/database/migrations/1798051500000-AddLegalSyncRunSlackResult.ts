import type {MigrationInterface, QueryRunner} from 'typeorm'

/** 개정 확인 실행 기록에 슬랙 전송 결과를 더한다. 개발 DB는 DB_SYNC로 이미 만들어졌을 수 있어 있으면 넘어간다. */
export class AddLegalSyncRunSlackResult1798051500000 implements MigrationInterface {
  name = 'AddLegalSyncRunSlackResult1798051500000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "legal_sync_run"
            ADD COLUMN IF NOT EXISTS "slackResult" character varying(16),
            ADD COLUMN IF NOT EXISTS "slackError" character varying(255)
        `)
    await queryRunner.query(`
            COMMENT ON COLUMN "legal_sync_run"."slackResult" IS '슬랙 전송 결과(전송함, 전송실패, 보낼내용없음, 설정없음). null이면 아직 보내지 않았다'
        `)
    await queryRunner.query(`
            COMMENT ON COLUMN "legal_sync_run"."slackError" IS '슬랙 전송 오류 종류. 웹훅 주소는 남기지 않는다'
        `)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "legal_sync_run" DROP COLUMN "slackError", DROP COLUMN "slackResult"
        `)
  }
}
