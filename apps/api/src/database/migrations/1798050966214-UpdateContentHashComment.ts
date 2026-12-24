import type {MigrationInterface, QueryRunner} from 'typeorm'

/** 비교용 해시가 소괄호 개정 표시도 빼게 돼 컬럼 설명을 맞춘다. 저장된 해시는 rehash:legal-provisions 명령이 다시 계산한다. */
export class UpdateContentHashComment1798050966214 implements MigrationInterface {
  name = 'UpdateContentHashComment1798050966214'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            COMMENT ON COLUMN "legal_provision"."contentHash" IS '비교용 sha256. 공백과 날짜가 든 개정 표시(<개정 …>, [본조신설 …], (개정 …))를 뺀 글로 계산한다. 계산 방법을 바꾸면 rehash:legal-provisions로 다시 계산한다'
        `)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            COMMENT ON COLUMN "legal_provision"."contentHash" IS '비교용 sha256. 공백과 연도가 든 꺾쇠·대괄호 개정 표시를 뺀 글로 계산한다'
        `)
  }
}
