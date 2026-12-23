import type {MigrationInterface, QueryRunner} from 'typeorm'

/**
 * 법령 개정 기록(legal_change)과 매일 확인한 실행 기록(legal_sync_run) 테이블을 만든다.
 * 개발 DB는 DB_SYNC로 이미 만들어졌을 수 있어 있으면 넘어간다. 외래키는 그래서 CREATE TABLE IF NOT EXISTS 안에 둔다.
 */
export class AddLegalChange1798051400000 implements MigrationInterface {
  name = 'AddLegalChange1798051400000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "legal_change" (
                "id" BIGSERIAL NOT NULL,
                "previousLawVersionId" bigint,
                "lawVersionId" bigint,
                "previousOrdinanceVersionId" bigint,
                "ordinanceVersionId" bigint,
                "effectiveDate" date NOT NULL,
                "changes" jsonb NOT NULL,
                "detectedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "notifiedAt" TIMESTAMP WITH TIME ZONE,
                "effectiveNotifiedAt" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "legal_change_version_ck" CHECK (
                    ("lawVersionId" IS NULL) <> ("ordinanceVersionId" IS NULL)
                    AND ("lawVersionId" IS NULL) = ("previousLawVersionId" IS NULL)
                    AND ("ordinanceVersionId" IS NULL) = ("previousOrdinanceVersionId" IS NULL)
                ),
                CONSTRAINT "PK_3a227f2ec79603b3d317da7dfbd" PRIMARY KEY ("id"),
                CONSTRAINT "legal_change_previous_law_version_fk" FOREIGN KEY ("previousLawVersionId") REFERENCES "laws"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
                CONSTRAINT "legal_change_law_version_fk" FOREIGN KEY ("lawVersionId") REFERENCES "laws"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
                CONSTRAINT "legal_change_previous_ordinance_version_fk" FOREIGN KEY ("previousOrdinanceVersionId") REFERENCES "ordinances"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
                CONSTRAINT "legal_change_ordinance_version_fk" FOREIGN KEY ("ordinanceVersionId") REFERENCES "ordinances"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
            );
            COMMENT ON COLUMN "legal_change"."previousLawVersionId" IS '바로 앞에 시행된 법령 버전(laws.id). 조례면 null';
            COMMENT ON COLUMN "legal_change"."lawVersionId" IS '새 법령 버전(laws.id). 조례면 null. 새 버전마다 한 행만 있다';
            COMMENT ON COLUMN "legal_change"."previousOrdinanceVersionId" IS '바로 앞에 시행된 조례 버전(ordinances.id). 법령이면 null';
            COMMENT ON COLUMN "legal_change"."ordinanceVersionId" IS '새 조례 버전(ordinances.id). 법령이면 null. 새 버전마다 한 행만 있다';
            COMMENT ON COLUMN "legal_change"."effectiveDate" IS '새 버전의 시행일';
            COMMENT ON COLUMN "legal_change"."changes" IS '바뀐 조문([{path, kind: 추가·수정·삭제, previousProvisionId, provisionId}]). 부칙만 바뀌었으면 빈 배열';
            COMMENT ON COLUMN "legal_change"."detectedAt" IS '발견 일시';
            COMMENT ON COLUMN "legal_change"."notifiedAt" IS '슬랙으로 알린 일시. null이면 아직 알리지 않았다. 처음 확인할 때 이미 저장돼 있던 버전은 알린 것으로 적는다';
            COMMENT ON COLUMN "legal_change"."effectiveNotifiedAt" IS '시행일이 된 뒤 다시 알린 일시. 처음 알린 날이 이미 시행일 이후면 notifiedAt과 함께 적는다'
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "legal_change_law_version_uq" ON "legal_change" ("lawVersionId")
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "legal_change_ordinance_version_uq" ON "legal_change" ("ordinanceVersionId")
        `)
    await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "legal_sync_run" (
                "id" BIGSERIAL NOT NULL,
                "startedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
                "finishedAt" TIMESTAMP WITH TIME ZONE,
                "checkedCount" integer NOT NULL DEFAULT '0',
                "newVersionCount" integer NOT NULL DEFAULT '0',
                "failures" jsonb NOT NULL DEFAULT '[]',
                CONSTRAINT "PK_88882dad3864540909005751d7c" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "legal_sync_run"."startedAt" IS '시작 일시';
            COMMENT ON COLUMN "legal_sync_run"."finishedAt" IS '끝까지 확인한 일시. null이면 확인 중이거나 중간에 멈췄다';
            COMMENT ON COLUMN "legal_sync_run"."checkedCount" IS '확인한 법령·조례 수';
            COMMENT ON COLUMN "legal_sync_run"."newVersionCount" IS '새로 저장한 버전 수';
            COMMENT ON COLUMN "legal_sync_run"."failures" IS '확인하지 못한 법령·조례([{target, reason}]). reason은 오류 종류만 적고 인증키가 든 URL은 남기지 않는다'
        `)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP TABLE "legal_sync_run"
        `)
    await queryRunner.query(`
            DROP TABLE "legal_change"
        `)
  }
}
