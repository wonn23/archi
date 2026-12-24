import type {MigrationInterface, QueryRunner} from 'typeorm'

const SOURCE_URL = 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq='

/**
 * 천안시 도시계획 조례 제2613호(2024-05-17 시행) 규칙에 제2990호(2027-02-01 시행)의 일련번호가 들어가 있어 바로잡는다.
 * 시드는 이미 있는 행을 고치지 않으므로 저장된 행은 여기서 고친다. 수치는 바꾸지 않는다.
 */
export class FixCheonanOrdinanceSerialNo1798049597265 implements MigrationInterface {
  name = 'FixCheonanOrdinanceSerialNo1798049597265'

  async up(queryRunner: QueryRunner): Promise<void> {
    await this.replaceSerialNo(queryRunner, '2181629', '1932763')
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await this.replaceSerialNo(queryRunner, '1932763', '2181629')
  }

  private async replaceSerialNo(
    queryRunner: QueryRunner,
    from: string,
    to: string,
  ): Promise<void> {
    await queryRunner.query(
      `
            UPDATE "regulation_limit_rule"
            SET "officialId" = $1, "sourceUrl" = $2
            WHERE "jurisdiction" = '충청남도 천안시'
                AND "effectiveFrom" = '2024-05-17'
                AND "officialId" = $3
        `,
      [to, `${SOURCE_URL}${to}`, from],
    )
  }
}
