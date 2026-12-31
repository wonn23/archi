import {MigrationInterface, QueryRunner} from 'typeorm'

export class AddCollationName1798680014174 implements MigrationInterface {
  name = 'AddCollationName1798680014174'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "law"
            ALTER COLUMN "name" TYPE text COLLATE "C"
        `)
    await queryRunner.query(`
            ALTER TABLE "law_version"
            ALTER COLUMN "name" TYPE text COLLATE "C"
        `)
    await queryRunner.query(`
            ALTER TABLE "provision_text"
            ALTER COLUMN "title" TYPE text COLLATE "C"
        `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "provision_text"
            ALTER COLUMN "title" TYPE text COLLATE pg_catalog."default"
        `)
    await queryRunner.query(`
            ALTER TABLE "law_version"
            ALTER COLUMN "name" TYPE text COLLATE pg_catalog."default"
        `)
    await queryRunner.query(`
            ALTER TABLE "law"
            ALTER COLUMN "name" TYPE text COLLATE pg_catalog."default"
        `)
  }
}
