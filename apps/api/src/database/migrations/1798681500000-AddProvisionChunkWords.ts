import type {MigrationInterface, QueryRunner} from 'typeorm'

/**
 * 단어 검색에 쓸 낱말 컬럼과 색인을 추가한다. 이미 저장한 조각은 빈 배열로 두므로 embed:laws를 다시 실행해 채운다.
 * 벡터는 다시 만들지 않는다.
 */
export class AddProvisionChunkWords1798681500000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    // 기본값은 있던 행을 채우는 데만 쓰고 지운다. 새 행에 낱말을 빠뜨리면 저장이 실패해 알 수 있다
    await queryRunner.query(
      `ALTER TABLE "provision_chunk" ADD "words" text[] NOT NULL DEFAULT '{}'`,
    )
    await queryRunner.query(
      'ALTER TABLE "provision_chunk" ALTER COLUMN "words" DROP DEFAULT',
    )
    await queryRunner.query(
      `COMMENT ON COLUMN "provision_chunk"."words" IS '단어 검색에 쓰는 낱말. 한글은 두 글자씩 겹쳐 자르고, 순위를 매기려고 나온 횟수만큼 담는다'`,
    )
    await queryRunner.query(
      'CREATE INDEX "provision_chunk_words_idx" ON "provision_chunk" USING gin ("words")',
    )
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX "provision_chunk_words_idx"')
    await queryRunner.query('ALTER TABLE "provision_chunk" DROP COLUMN "words"')
  }
}
