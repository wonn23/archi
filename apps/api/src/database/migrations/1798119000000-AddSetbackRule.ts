import type {MigrationInterface, QueryRunner} from 'typeorm'

/** 대지 안의 공지 규칙 테이블을 만든다. 개발 DB는 DB_SYNC로 이미 만들어졌을 수 있어 있으면 넘어간다. */
export class AddSetbackRule1798119000000 implements MigrationInterface {
  name = 'AddSetbackRule1798119000000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "setback_rule" (
                "id" BIGSERIAL NOT NULL,
                "authorityLevel" character varying(16) COLLATE "C" NOT NULL,
                "jurisdiction" character varying(32) COLLATE "C" NOT NULL,
                "boundary" character varying(16) NOT NULL,
                "itemKey" character varying(32) NOT NULL,
                "uses" jsonb NOT NULL,
                "excludedUses" jsonb NOT NULL,
                "minFloorAreaSqm" numeric(12,2),
                "maxFloorAreaSqm" numeric(12,2),
                "zones" jsonb NOT NULL,
                "excludedZones" jsonb NOT NULL,
                "conditions" jsonb NOT NULL,
                "isFallback" boolean NOT NULL,
                "distanceM" numeric(5,2),
                "maxDistanceM" numeric(5,2),
                "measuredFrom" character varying(16) NOT NULL,
                "facilityText" text NOT NULL,
                "criteriaText" text NOT NULL,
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
                CONSTRAINT "PK_f705c67d99fc665309999c9f973" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "setback_rule"."authorityLevel" IS '규칙을 정한 법령 단계(법률, 시행령, 조례)';
            COMMENT ON COLUMN "setback_rule"."jurisdiction" IS '조례를 정한 지자체(예: "경상북도 김천시"). 법률·시행령: "전국"';
            COMMENT ON COLUMN "setback_rule"."boundary" IS '거리를 재기 시작하는 선(건축선, 인접대지경계선)';
            COMMENT ON COLUMN "setback_rule"."itemKey" IS '별표의 위치(예: "제1호다목-1")';
            COMMENT ON COLUMN "setback_rule"."uses" IS '대상 용도(건축법 시행령 별표 1의 이름). 비면 모든 용도';
            COMMENT ON COLUMN "setback_rule"."excludedUses" IS '대상에서 빼는 용도';
            COMMENT ON COLUMN "setback_rule"."minFloorAreaSqm" IS '해당 용도 바닥면적 합계의 하한(㎡, 이상). 없으면 null';
            COMMENT ON COLUMN "setback_rule"."maxFloorAreaSqm" IS '해당 용도 바닥면적 합계의 상한(㎡, 미만). 없으면 null';
            COMMENT ON COLUMN "setback_rule"."zones" IS '적용하는 용도지역. 비면 제한 없음';
            COMMENT ON COLUMN "setback_rule"."excludedZones" IS '제외하는 용도지역. 비면 제한 없음';
            COMMENT ON COLUMN "setback_rule"."conditions" IS '용도·면적·용도지역 밖의 조건(종류, 이름, 맞으면적용·맞으면제외, 층수). 모두 "그리고"로 본다';
            COMMENT ON COLUMN "setback_rule"."isFallback" IS '"그 밖의 모든 건축물"인지. 다른 행이 하나도 맞지 않을 때만 쓴다';
            COMMENT ON COLUMN "setback_rule"."distanceM" IS '띄어야 할 거리(m). 시행령은 조례가 정할 수 있는 범위의 하한. 다른 법을 따르라고만 적었으면 null';
            COMMENT ON COLUMN "setback_rule"."maxDistanceM" IS '조례가 정할 수 있는 범위의 상한(m). 조례는 null';
            COMMENT ON COLUMN "setback_rule"."measuredFrom" IS '거리를 재는 건축물의 위치(건축물각부분, 외벽선, 처마선)';
            COMMENT ON COLUMN "setback_rule"."facilityText" IS '별표의 대상 칸 원문';
            COMMENT ON COLUMN "setback_rule"."criteriaText" IS '별표의 기준 칸 원문';
            COMMENT ON COLUMN "setback_rule"."notes" IS '심의 완화 등 다른 컬럼으로 옮기지 못한 단서';
            COMMENT ON COLUMN "setback_rule"."sourceTitle" IS '출처 법령·조례명';
            COMMENT ON COLUMN "setback_rule"."sourceArticle" IS '조문과 별표(예: "제34조, 별표 4")';
            COMMENT ON COLUMN "setback_rule"."sourceUrl" IS '출처 원문 URL';
            COMMENT ON COLUMN "setback_rule"."sourceText" IS '조문과 별표 원문';
            COMMENT ON COLUMN "setback_rule"."officialId" IS '법령일련번호·자치법규일련번호(법제처 MST)';
            COMMENT ON COLUMN "setback_rule"."promulgationNo" IS '공포번호';
            COMMENT ON COLUMN "setback_rule"."effectiveFrom" IS '이 규칙을 확인한 버전의 시행일';
            COMMENT ON COLUMN "setback_rule"."effectiveTo" IS '다음 버전 시행일 전날. null이면 현행';
            COMMENT ON COLUMN "setback_rule"."verificationStatus" IS '검증 상태(초안, 원문대조: 원문과 대조함, 승인: 실무자 승인, 폐기)';
            COMMENT ON COLUMN "setback_rule"."extractedBy" IS '추출 주체(AI·수동)';
            COMMENT ON COLUMN "setback_rule"."createdAt" IS '저장 일시'
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "setback_rule_version_uq" ON "setback_rule" ("jurisdiction", "effectiveFrom", "itemKey")
        `)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP INDEX "public"."setback_rule_version_uq"
        `)
    await queryRunner.query(`
            DROP TABLE "setback_rule"
        `)
  }
}
