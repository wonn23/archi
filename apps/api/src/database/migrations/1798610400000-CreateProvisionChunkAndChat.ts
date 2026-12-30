import type {MigrationInterface, QueryRunner} from 'typeorm'

export class CreateProvisionChunkAndChat1798610400000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS vector')
    await queryRunner.query(`
      CREATE TABLE "provision_chunk" (
        "id" BIGSERIAL NOT NULL,
        "text_id" bigint NOT NULL,
        "seq" integer NOT NULL,
        "content" text NOT NULL,
        "source_path" text,
        "embedding_model" character varying NOT NULL,
        "embedding" vector(1024) NOT NULL,
        CONSTRAINT "provision_chunk_uq" UNIQUE ("text_id", "embedding_model", "seq"),
        CONSTRAINT "PK_2ec4a8129346cafcf5e7a093850" PRIMARY KEY ("id")
      )
    `)
    await queryRunner.query(`
      CREATE TABLE "chat" (
        "id" SERIAL NOT NULL,
        "embedding" vector(1024) NOT NULL,
        CONSTRAINT "PK_9d0b2ba74336710fd31154738a5" PRIMARY KEY ("id")
      )
    `)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    // vector 확장은 다른 곳에서 쓸 수 있으므로 지우지 않는다.
    await queryRunner.query('DROP TABLE "chat"')
    await queryRunner.query('DROP TABLE "provision_chunk"')
  }
}
