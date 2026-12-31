import type {MigrationInterface, QueryRunner} from 'typeorm'

export class AddLawAbbreviation1798675200000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "law" ADD "abbreviation" text')
    await queryRunner.query(
      `COMMENT ON COLUMN "law"."abbreviation" IS '법제처가 정한 약칭(국토계획법 시행령). 약칭이 없는 법령과 행정규칙·자치법규는 null'`,
    )
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "law" DROP COLUMN "abbreviation"')
  }
}
