import type {MigrationInterface, QueryRunner} from 'typeorm'

/**
 * 법령·조례의 조문 테이블(legal_provision)을 만들고, 버전 테이블에 본문을 저장한 일시를 더한다.
 * 개발 DB는 DB_SYNC로 이미 만들어졌을 수 있어 있으면 넘어간다. 외래키는 그래서 CREATE TABLE IF NOT EXISTS 안에 둔다.
 */
export class AddLegalProvision1798049953975 implements MigrationInterface {
  name = 'AddLegalProvision1798049953975'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "legal_provision" (
                "id" BIGSERIAL NOT NULL,
                "lawVersionId" bigint,
                "ordinanceVersionId" bigint,
                "parentId" bigint,
                "kind" character varying(8) NOT NULL,
                "path" character varying(64) NOT NULL,
                "sortOrder" integer NOT NULL,
                "title" text,
                "text" text NOT NULL,
                "contentHash" character varying(64) NOT NULL,
                "isDeleted" boolean NOT NULL,
                "files" jsonb,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "legal_provision_version_ck" CHECK (
                    ("lawVersionId" IS NULL) <> ("ordinanceVersionId" IS NULL)
                ),
                CONSTRAINT "PK_b5d4891e075d9966c1c14cc6d88" PRIMARY KEY ("id"),
                CONSTRAINT "legal_provision_law_version_fk" FOREIGN KEY ("lawVersionId") REFERENCES "laws"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
                CONSTRAINT "legal_provision_ordinance_version_fk" FOREIGN KEY ("ordinanceVersionId") REFERENCES "ordinances"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
                CONSTRAINT "legal_provision_parent_fk" FOREIGN KEY ("parentId") REFERENCES "legal_provision"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
            );
            COMMENT ON COLUMN "legal_provision"."lawVersionId" IS '법령 버전(laws.id). 조례의 조문이면 null';
            COMMENT ON COLUMN "legal_provision"."ordinanceVersionId" IS '조례 버전(ordinances.id). 법령의 조문이면 null';
            COMMENT ON COLUMN "legal_provision"."parentId" IS '상위 행(legal_provision.id). 조·별표는 null';
            COMMENT ON COLUMN "legal_provision"."kind" IS '종류(조, 항, 호, 목, 별표)';
            COMMENT ON COLUMN "legal_provision"."path" IS '버전 안의 위치(예: 제84조제1항제4호, 제84조의2, 별표 24). 규칙의 sourceArticle과 같은 표기';
            COMMENT ON COLUMN "legal_provision"."sortOrder" IS '버전 안의 원문 순서(0부터)';
            COMMENT ON COLUMN "legal_provision"."title" IS '조 제목 또는 별표 제목. 없으면 null';
            COMMENT ON COLUMN "legal_provision"."text" IS '그 행 자신의 원문(개정 표시 포함). 아래 행의 글은 넣지 않는다. 파일로만 있는 별표는 빈 문자열. 경로가 겹쳐 나누지 못한 조는 조 전체의 글';
            COMMENT ON COLUMN "legal_provision"."contentHash" IS '비교용 sha256. 공백과 연도가 든 꺾쇠·대괄호 개정 표시를 뺀 글로 계산한다';
            COMMENT ON COLUMN "legal_provision"."isDeleted" IS '삭제된 조문인지("제8조 삭제 <2009.8.5>" 등)';
            COMMENT ON COLUMN "legal_provision"."files" IS '별표 파일의 형식과 주소([{format, url}]). 별표가 아니면 null';
            COMMENT ON COLUMN "legal_provision"."createdAt" IS '저장 일시'
        `)
    await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "legal_provision_parent_idx" ON "legal_provision" ("parentId")
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "legal_provision_ordinance_path_uq" ON "legal_provision" ("ordinanceVersionId", "path")
            WHERE "ordinanceVersionId" IS NOT NULL
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "legal_provision_law_path_uq" ON "legal_provision" ("lawVersionId", "path")
            WHERE "lawVersionId" IS NOT NULL
        `)
    await queryRunner.query(`
            ALTER TABLE "laws"
            ADD COLUMN IF NOT EXISTS "contentFetchedAt" TIMESTAMP WITH TIME ZONE
        `)
    await queryRunner.query(`
            COMMENT ON COLUMN "laws"."contentFetchedAt" IS '본문을 조문(legal_provision)으로 모두 저장한 일시. null이면 본문이 없는 버전이다'
        `)
    await queryRunner.query(`
            ALTER TABLE "ordinances"
            ADD COLUMN IF NOT EXISTS "contentFetchedAt" TIMESTAMP WITH TIME ZONE
        `)
    await queryRunner.query(`
            COMMENT ON COLUMN "ordinances"."contentFetchedAt" IS '본문을 조문(legal_provision)으로 모두 저장한 일시. null이면 본문이 없는 버전이다'
        `)
    await queryRunner.query(`
            COMMENT ON COLUMN "ordinances"."status" IS '현행연혁코드(현행, 연혁). 법제처 기준이며 시행 중이라는 뜻이 아니다. 현행은 가장 최근에 공포된 버전이라 시행 전일 수 있으므로, 시행 중인 버전은 시행일자로 고른다'
        `)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            COMMENT ON COLUMN "ordinances"."status" IS '현행연혁코드(현행, 연혁). 조회 시점 기준이라 개정되면 현행이 연혁으로 바뀐다'
        `)
    await queryRunner.query(`
            ALTER TABLE "ordinances" DROP COLUMN "contentFetchedAt"
        `)
    await queryRunner.query(`
            ALTER TABLE "laws" DROP COLUMN "contentFetchedAt"
        `)
    await queryRunner.query(`
            DROP INDEX "public"."legal_provision_law_path_uq"
        `)
    await queryRunner.query(`
            DROP INDEX "public"."legal_provision_ordinance_path_uq"
        `)
    await queryRunner.query(`
            DROP INDEX "public"."legal_provision_parent_idx"
        `)
    await queryRunner.query(`
            DROP TABLE "legal_provision"
        `)
  }
}
