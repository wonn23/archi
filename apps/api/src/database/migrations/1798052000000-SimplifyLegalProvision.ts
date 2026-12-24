import type {MigrationInterface, QueryRunner} from 'typeorm'

const OLD_COMMENTS: Record<string, string> = {
  effectiveDate:
    '조문시행일자 또는 별표시행일자. 법령의 장·절·조·별표·서식에만 있다',
  revisionType:
    '조문제개정유형. 법제처가 버전의 제개정구분을 모든 조에 똑같이 주기도 하므로 바뀐 조인지는 isChanged로 본다. 법령의 장·절·조에만 있다',
  isChanged: '조문변경여부(이 버전에서 바뀐 조인지). 법령의 장·절·조에만 있다',
  movedFrom:
    '조문이동이전(옮기기 전의 조, 예: 제84조의2). 옮기지 않았으면 null',
  movedTo: '조문이동이후(옮긴 뒤의 조). 옮기지 않았으면 null',
  reference:
    '조문참고자료(예: [전문개정 2009.2.6]). 법령의 장·절·조에만 있다. 없으면 null',
}

/** legal_provision에서 읽는 곳이 없는 컬럼 6개를 뺀다. 조문의 id와 글은 바꾸지 않는다. */
export class SimplifyLegalProvision1798052000000 implements MigrationInterface {
  name = 'SimplifyLegalProvision1798052000000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "legal_provision"
            DROP COLUMN "effectiveDate",
            DROP COLUMN "revisionType",
            DROP COLUMN "isChanged",
            DROP COLUMN "movedFrom",
            DROP COLUMN "movedTo",
            DROP COLUMN "reference"
        `)
  }

  /** 컬럼은 다시 만들지만 값은 모두 null이다. 원래 값은 legal_document.rawResponse의 조문단위와 별표단위에 있다. */
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "legal_provision"
            ADD COLUMN "effectiveDate" date,
            ADD COLUMN "revisionType" character varying(16),
            ADD COLUMN "isChanged" boolean,
            ADD COLUMN "movedFrom" character varying(16),
            ADD COLUMN "movedTo" character varying(16),
            ADD COLUMN "reference" text
        `)
    for (const [column, comment] of Object.entries(OLD_COMMENTS)) {
      await queryRunner.query(
        `COMMENT ON COLUMN "legal_provision"."${column}" IS '${comment}'`,
      )
    }
  }
}
