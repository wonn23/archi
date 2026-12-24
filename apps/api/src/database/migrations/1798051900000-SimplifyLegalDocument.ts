import type {MigrationInterface, QueryRunner} from 'typeorm'

const LAW_STATUS_COMMENT =
  '시행 상태(시행예정, 시행중, 시행종료). 법제처 용어로는 시행예정, 현행, 연혁이다. 시행일로 계산해 저장할 때와 매일 0시(한국 시간)에 고친다. 기준일이 오늘이 아닌 검토는 이 값이 아니라 시행일자로 버전을 고른다'

const OLD_COMMENTS: Record<string, string> = {
  lawStatus:
    '법령의 현행연혁코드(연혁, 시행예정, 현행). 조회 시점 기준이라 시행일이 지나면 시행예정이 현행으로 바뀐다. 자치법규면 null',
  revisionText: '개정문. 법제처가 주지 않았거나 본문을 받기 전이면 null',
  revisionReason: '제개정이유. 법제처가 주지 않았거나 본문을 받기 전이면 null',
  ministryCode: '소관부처코드. 공동 소관이면 쉼표로 이어진다. 자치법규면 null',
  selfOrOtherLaw: '자법타법여부. 자치법규면 null',
  jointOrdinanceInfo: '공동부령정보. 자치법규면 null',
  fieldName: '자치법규분야명. 법령이면 null',
  referenceDataType: '자치법규의 참조데이터구분. 법령이면 null',
}

const setComment = (
  queryRunner: QueryRunner,
  column: string,
  comment: string,
) =>
  queryRunner.query(
    `COMMENT ON COLUMN "legal_document"."${column}" IS '${comment}'`,
  )

/**
 * legal_document에서 쓰지 않는 컬럼 7개를 빼고, lawStatus를 시행예정, 시행중, 시행종료로 바꿔 자치법규에도 채운다.
 * lawStatus는 toEnforcementStatuses와 같은 규칙으로 계산한다. 실행한 뒤에는 api가 켜질 때와 매일 0시에 다시 계산한다.
 */
export class SimplifyLegalDocument1798051900000 implements MigrationInterface {
  name = 'SimplifyLegalDocument1798051900000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "legal_document"
            DROP CONSTRAINT "legal_document_kind_ck",
            DROP COLUMN "revisionText",
            DROP COLUMN "revisionReason",
            DROP COLUMN "ministryCode",
            DROP COLUMN "selfOrOtherLaw",
            DROP COLUMN "jointOrdinanceInfo",
            DROP COLUMN "fieldName",
            DROP COLUMN "referenceDataType"
        `)
    // 시행일을 모르는 옛 버전(9999-12-31)은 시행예정이 아니다. 폐지된 문서에는 시행중인 버전이 없다
    await queryRunner.query(`
            WITH "today" AS (
                SELECT (now() AT TIME ZONE 'Asia/Seoul')::date AS "date"
            ), "latest" AS (
                SELECT DISTINCT ON ("kind", "sourceId") "id"
                FROM "legal_document", "today"
                WHERE "effectiveDate" <= "today"."date"
                ORDER BY "kind", "sourceId", "effectiveDate" DESC, "promulgationDate" DESC, "id"
            )
            UPDATE "legal_document" document
            SET "lawStatus" = CASE
                WHEN document."effectiveDate" = '9999-12-31' THEN '시행종료'
                WHEN document."effectiveDate" > "today"."date" THEN '시행예정'
                WHEN document."id" IN (SELECT "id" FROM "latest")
                    AND document."revisionType" NOT IN ('폐지', '일괄폐지', '타법폐지') THEN '시행중'
                ELSE '시행종료'
            END
            FROM "today"
        `)
    await queryRunner.query(`
            ALTER TABLE "legal_document"
            ALTER COLUMN "lawStatus" SET NOT NULL,
            ADD CONSTRAINT "legal_document_kind_ck" CHECK (("kind" = '법령' AND "ministry" IS NOT NULL AND "localGovernment" IS NULL) OR ("kind" = '자치법규' AND "localGovernment" IS NOT NULL AND "ministry" IS NULL))
        `)
    await setComment(queryRunner, 'lawStatus', LAW_STATUS_COMMENT)
  }

  /**
   * 뺀 컬럼 7개는 다시 만들지만 값은 모두 null이다.
   * - 개정문과 제개정이유는 본문을 받은 버전이면 rawResponse에 원문이 남아 있다.
   * - 소관부처코드, 자법타법여부, 공동부령정보, 자치법규분야명, 참조데이터구분은 법제처 목록 조회로 다시 얻어야 한다.
   * lawStatus는 계산한 상태를 법제처 용어로 바꾸고, 자치법규는 null로 되돌린다.
   */
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "legal_document"
            DROP CONSTRAINT "legal_document_kind_ck",
            ALTER COLUMN "lawStatus" DROP NOT NULL,
            ADD COLUMN "revisionText" text,
            ADD COLUMN "revisionReason" text,
            ADD COLUMN "ministryCode" character varying(255),
            ADD COLUMN "selfOrOtherLaw" character varying(16),
            ADD COLUMN "jointOrdinanceInfo" text,
            ADD COLUMN "fieldName" character varying(255),
            ADD COLUMN "referenceDataType" character varying(16)
        `)
    await queryRunner.query(`
            UPDATE "legal_document"
            SET "lawStatus" = CASE
                WHEN "kind" = '자치법규' THEN NULL
                WHEN "lawStatus" = '시행중' THEN '현행'
                WHEN "lawStatus" = '시행종료' THEN '연혁'
                ELSE "lawStatus"
            END
        `)
    await queryRunner.query(`
            ALTER TABLE "legal_document"
            ADD CONSTRAINT "legal_document_kind_ck" CHECK (("kind" = '법령' AND "ministry" IS NOT NULL AND "lawStatus" IS NOT NULL AND "localGovernment" IS NULL) OR ("kind" = '자치법규' AND "localGovernment" IS NOT NULL AND "ministry" IS NULL AND "lawStatus" IS NULL))
        `)
    for (const [column, comment] of Object.entries(OLD_COMMENTS)) {
      await setComment(queryRunner, column, comment)
    }
  }
}
