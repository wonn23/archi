import type {MigrationInterface, QueryRunner} from 'typeorm'

/** 공개공지 규칙 테이블을 만든다. 개발 DB는 DB_SYNC로 이미 만들어졌을 수 있어 있으면 넘어간다. */
export class AddOpenSpaceRule1798045590597 implements MigrationInterface {
  name = 'AddOpenSpaceRule1798045590597'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "open_space_rule" (
                "id" BIGSERIAL NOT NULL,
                "authorityLevel" character varying(16) COLLATE "C" NOT NULL,
                "jurisdiction" character varying(32) COLLATE "C" NOT NULL,
                "itemKey" character varying(32) NOT NULL,
                "targets" jsonb NOT NULL,
                "areaBase" character varying(16) NOT NULL,
                "ratio" jsonb,
                "installation" jsonb,
                "relaxation" jsonb,
                "landscapingIncluded" character varying(16) NOT NULL,
                "notes" jsonb NOT NULL,
                "sourceTitle" character varying(128) NOT NULL,
                "sourceArticle" character varying(64) NOT NULL,
                "sourceUrl" character varying(512) NOT NULL,
                "sourceText" text NOT NULL,
                "officialId" character varying(32) NOT NULL,
                "promulgationNo" character varying(32) NOT NULL,
                "effectiveFrom" date NOT NULL,
                "effectiveTo" date,
                "verificationStatus" character varying(16) NOT NULL,
                "extractedBy" character varying(16) NOT NULL,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_777890cbcfe37105b3c60f331b9" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "open_space_rule"."authorityLevel" IS '규칙을 정한 법령 단계(법률, 시행령, 조례)';
            COMMENT ON COLUMN "open_space_rule"."jurisdiction" IS '조례를 정한 지자체(예: "경상북도 김천시"). 법률·시행령: "전국"';
            COMMENT ON COLUMN "open_space_rule"."itemKey" IS '조 번호(예: "제29조")';
            COMMENT ON COLUMN "open_space_rule"."targets" IS '설치 대상 용도(건축법 시행령 별표 1의 이름)와 최소 바닥면적(㎡, 10진 문자열)';
            COMMENT ON COLUMN "open_space_rule"."areaBase" IS '규모와 비율을 정하는 기준 면적(용도별바닥면적, 연면적합계)';
            COMMENT ON COLUMN "open_space_rule"."ratio" IS '대지면적에 대한 의무 비율(단일·면적구간·용도별, %, 10진 문자열). 법률·시행령은 null';
            COMMENT ON COLUMN "open_space_rule"."installation" IS '설치 기준(최대 개소 수, 1개소 최소 면적, 최소 폭, 필로티 유효높이). 조례에 없으면 null';
            COMMENT ON COLUMN "open_space_rule"."relaxation" IS '완화 산식 종류·상한 배수와 원문. 완화 규정이 없으면 null';
            COMMENT ON COLUMN "open_space_rule"."landscapingIncluded" IS '조경면적 산입(가능, 불가, 조건부, 규정없음)';
            COMMENT ON COLUMN "open_space_rule"."notes" IS '다른 컬럼으로 옮기지 못한 산입 기준·예외의 요약';
            COMMENT ON COLUMN "open_space_rule"."sourceTitle" IS '출처 법령·조례명';
            COMMENT ON COLUMN "open_space_rule"."sourceArticle" IS '조문(예: "제29조제1항부터 제4항까지")';
            COMMENT ON COLUMN "open_space_rule"."sourceUrl" IS '출처 원문 URL';
            COMMENT ON COLUMN "open_space_rule"."sourceText" IS '조문 원문';
            COMMENT ON COLUMN "open_space_rule"."officialId" IS '법령일련번호·자치법규일련번호(법제처 MST)';
            COMMENT ON COLUMN "open_space_rule"."promulgationNo" IS '공포번호';
            COMMENT ON COLUMN "open_space_rule"."effectiveFrom" IS '이 규칙을 확인한 버전의 시행일';
            COMMENT ON COLUMN "open_space_rule"."effectiveTo" IS '다음 버전 시행일 전날. null이면 현행';
            COMMENT ON COLUMN "open_space_rule"."verificationStatus" IS '검증 상태(초안, 원문대조: 원문과 대조함, 승인: 실무자 승인, 폐기)';
            COMMENT ON COLUMN "open_space_rule"."extractedBy" IS '추출 주체(AI·수동)';
            COMMENT ON COLUMN "open_space_rule"."createdAt" IS '저장 일시'
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "open_space_rule_version_uq" ON "open_space_rule" ("jurisdiction", "effectiveFrom", "itemKey")
        `)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP INDEX "public"."open_space_rule_version_uq"
        `)
    await queryRunner.query(`
            DROP TABLE "open_space_rule"
        `)
  }
}
