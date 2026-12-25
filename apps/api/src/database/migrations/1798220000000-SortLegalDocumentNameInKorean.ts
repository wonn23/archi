import type {MigrationInterface, QueryRunner} from 'typeorm'

/**
 * 법 이름(legal_document.name)을 가나다순으로 정렬한다. DB 기본 정렬 규칙(en_US)은 한글의 앞뒤를 구분하지 못한다.
 * 이름은 바꾸지 않는다. 엔티티만 고치고 DB_SYNC에 맡기면 TypeORM이 길이(255)를 빼고 바꾸므로 이 마이그레이션을 먼저 실행한다.
 */
export class SortLegalDocumentNameInKorean1798220000000 implements MigrationInterface {
  name = 'SortLegalDocumentNameInKorean1798220000000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "legal_document" ALTER COLUMN "name" TYPE character varying(255) COLLATE "ko-KR-x-icu"`,
    )
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "legal_document" ALTER COLUMN "name" TYPE character varying(255) COLLATE pg_catalog."default"`,
    )
  }
}
