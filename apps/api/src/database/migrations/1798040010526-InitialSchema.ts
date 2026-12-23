import type {MigrationInterface, QueryRunner} from 'typeorm'

/** 모든 테이블을 만든다. 개발 DB는 DB_SYNC로 이미 만들어졌을 수 있어 있으면 넘어간다. */
export class InitialSchema1798040010526 implements MigrationInterface {
  name = 'InitialSchema1798040010526'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "height_regulation_snapshot" (
                "snapshotKey" character varying(128) NOT NULL,
                "payload" jsonb NOT NULL,
                "fetchedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
                CONSTRAINT "PK_a90df4d3e971c71c064b8f33b1a" PRIMARY KEY ("snapshotKey")
            );
            COMMENT ON COLUMN "height_regulation_snapshot"."snapshotKey" IS '조문을 가리키는 키(예: "law:건축법:60", "ordinance:경상북도 김천시")';
            COMMENT ON COLUMN "height_regulation_snapshot"."payload" IS '법제처에서 마지막으로 받은 조문. 법제처가 응답하지 않을 때 대신 보여 준다';
            COMMENT ON COLUMN "height_regulation_snapshot"."fetchedAt" IS '법제처에서 받은 일시'
        `)
    await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "laws" (
                "id" BIGSERIAL NOT NULL,
                "lawId" character varying(16) NOT NULL,
                "lawSerialNo" character varying(16) NOT NULL,
                "status" character varying(16) NOT NULL,
                "name" character varying(255) NOT NULL,
                "abbreviation" character varying(255),
                "kindName" character varying(32) NOT NULL,
                "ministryName" character varying(255) NOT NULL,
                "ministryCode" character varying(255) NOT NULL,
                "promulgationNo" character varying(16) NOT NULL,
                "revisionType" character varying(16) NOT NULL,
                "promulgationDate" date NOT NULL,
                "effectiveDate" date NOT NULL,
                "selfOrOtherLaw" character varying(16),
                "jointOrdinanceInfo" text,
                "detailPath" character varying(512) NOT NULL,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_44cb27c4edaa03da5e06d635432" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "laws"."lawId" IS '법령ID. 같은 법령의 모든 버전이 공유한다(예: 009294)';
            COMMENT ON COLUMN "laws"."lawSerialNo" IS '법령일련번호(MST). 버전마다 다르다';
            COMMENT ON COLUMN "laws"."status" IS '현행연혁코드(연혁, 시행예정, 현행). 조회 시점 기준이라 시행일이 지나면 시행예정이 현행으로 바뀐다';
            COMMENT ON COLUMN "laws"."name" IS '법령명한글';
            COMMENT ON COLUMN "laws"."abbreviation" IS '법령약칭명';
            COMMENT ON COLUMN "laws"."kindName" IS '법령구분명(법률·대통령령·국토교통부령 등)';
            COMMENT ON COLUMN "laws"."ministryName" IS '소관부처명. 공동 소관이면 쉼표로 이어진다';
            COMMENT ON COLUMN "laws"."ministryCode" IS '소관부처코드. 공동 소관이면 쉼표로 이어진다';
            COMMENT ON COLUMN "laws"."promulgationNo" IS '공포번호. 앞자리 0을 지키려고 문자열로 둔다(예: 01638)';
            COMMENT ON COLUMN "laws"."revisionType" IS '제개정구분명(제정·일부개정·타법개정 등)';
            COMMENT ON COLUMN "laws"."promulgationDate" IS '공포일자';
            COMMENT ON COLUMN "laws"."effectiveDate" IS '시행일자';
            COMMENT ON COLUMN "laws"."selfOrOtherLaw" IS '자법타법여부';
            COMMENT ON COLUMN "laws"."jointOrdinanceInfo" IS '공동부령정보';
            COMMENT ON COLUMN "laws"."detailPath" IS '법령상세링크. 인증키(OC)는 빼고 저장한다';
            COMMENT ON COLUMN "laws"."createdAt" IS '저장 일시';
            COMMENT ON COLUMN "laws"."updatedAt" IS '수정 일시'
        `)
    await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "laws_law_id_idx" ON "laws" ("lawId")
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "laws_version_uq" ON "laws" ("lawSerialNo", "effectiveDate")
        `)
    await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "ordinances" (
                "id" BIGSERIAL NOT NULL,
                "ordinanceId" character varying(16) NOT NULL,
                "ordinanceSerialNo" character varying(16) NOT NULL,
                "status" character varying(16) NOT NULL,
                "name" character varying(255) NOT NULL,
                "fieldName" character varying(255),
                "kindName" character varying(32) NOT NULL,
                "localGovernmentName" character varying(64) NOT NULL,
                "promulgationNo" character varying(16) NOT NULL,
                "revisionType" character varying(16) NOT NULL,
                "referenceDataType" character varying(16),
                "promulgationDate" date NOT NULL,
                "effectiveDate" date NOT NULL,
                "detailPath" character varying(512) NOT NULL,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_80dc8ca9f9cc150b3efc1529c9b" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "ordinances"."ordinanceId" IS '자치법규ID. 같은 자치법규의 모든 버전이 공유한다';
            COMMENT ON COLUMN "ordinances"."ordinanceSerialNo" IS '자치법규일련번호(MST). 버전마다 다르다';
            COMMENT ON COLUMN "ordinances"."status" IS '현행연혁코드(현행, 연혁). 조회 시점 기준이라 개정되면 현행이 연혁으로 바뀐다';
            COMMENT ON COLUMN "ordinances"."name" IS '자치법규명';
            COMMENT ON COLUMN "ordinances"."fieldName" IS '자치법규분야명';
            COMMENT ON COLUMN "ordinances"."kindName" IS '자치법규종류(조례·규칙·훈령·고시 등)';
            COMMENT ON COLUMN "ordinances"."localGovernmentName" IS '지자체기관명(예: 서울특별시, 경기도 수원시)';
            COMMENT ON COLUMN "ordinances"."promulgationNo" IS '공포번호. 앞자리 0을 지키려고 문자열로 둔다';
            COMMENT ON COLUMN "ordinances"."revisionType" IS '제개정구분명(제정·일부개정·전부개정 등)';
            COMMENT ON COLUMN "ordinances"."referenceDataType" IS '참조데이터구분';
            COMMENT ON COLUMN "ordinances"."promulgationDate" IS '공포일자';
            COMMENT ON COLUMN "ordinances"."effectiveDate" IS '시행일자';
            COMMENT ON COLUMN "ordinances"."detailPath" IS '자치법규상세링크. 인증키(OC)는 빼고 저장한다';
            COMMENT ON COLUMN "ordinances"."createdAt" IS '저장 일시';
            COMMENT ON COLUMN "ordinances"."updatedAt" IS '수정 일시'
        `)
    await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "ordinances_ordinance_id_idx" ON "ordinances" ("ordinanceId")
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "ordinances_serial_no_uq" ON "ordinances" ("ordinanceSerialNo")
        `)
    await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "ordinances_name_idx" ON "ordinances" ("name")
        `)
    await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "ordinances_local_government_idx" ON "ordinances" ("localGovernmentName")
        `)
    await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "parking_requirement_rule" (
                "id" BIGSERIAL NOT NULL,
                "authorityLevel" character varying(16) COLLATE "C" NOT NULL,
                "jurisdiction" character varying(32) COLLATE "C" NOT NULL,
                "itemKey" character varying(32) NOT NULL,
                "region" character varying(8) NOT NULL,
                "uses" jsonb NOT NULL,
                "excludedUses" jsonb NOT NULL,
                "formula" jsonb NOT NULL,
                "reviewConditions" jsonb NOT NULL,
                "managementZones" jsonb NOT NULL,
                "sourceTitle" character varying(128) NOT NULL,
                "sourceArticle" character varying(64) NOT NULL,
                "sourceUrl" character varying(512) NOT NULL,
                "facilityText" text NOT NULL,
                "criteriaText" text NOT NULL,
                "officialId" character varying(32) NOT NULL,
                "promulgationNo" character varying(32) NOT NULL,
                "effectiveFrom" date NOT NULL,
                "effectiveTo" date,
                "verificationStatus" character varying(16) NOT NULL,
                "extractedBy" character varying(16) NOT NULL,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_3c9e9c2275b27ad25f9c6578e1f" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "parking_requirement_rule"."authorityLevel" IS '규칙을 정한 법령 단계(시행령, 조례)';
            COMMENT ON COLUMN "parking_requirement_rule"."jurisdiction" IS '조례를 정한 지자체(예: "경상북도 김천시"). 시행령: "전국"';
            COMMENT ON COLUMN "parking_requirement_rule"."itemKey" IS '별표 안의 항목(예: "제2호", 한 호를 나누면 "제2호-2", "비고1-가")';
            COMMENT ON COLUMN "parking_requirement_rule"."region" IS '조례가 기준을 나누는 구역(전체, 동지역, 읍면지역)';
            COMMENT ON COLUMN "parking_requirement_rule"."uses" IS '적용 용도(건축법 시행령 별표 1의 분류 이름)';
            COMMENT ON COLUMN "parking_requirement_rule"."excludedUses" IS '적용 용도 가운데 이 호에서 빼는 용도';
            COMMENT ON COLUMN "parking_requirement_rule"."formula" IS '계산 방법(면적구간·면제·별도기준). 수치는 10진 문자열이나 분수 문자열("2000/150")';
            COMMENT ON COLUMN "parking_requirement_rule"."reviewConditions" IS '맞으면 확인필요로 두는 예외 조건과 사유';
            COMMENT ON COLUMN "parking_requirement_rule"."managementZones" IS '조례가 설치대상으로 정한 관리지역(주차장법 제19조제1항)';
            COMMENT ON COLUMN "parking_requirement_rule"."sourceTitle" IS '출처 법령·조례명';
            COMMENT ON COLUMN "parking_requirement_rule"."sourceArticle" IS '조문과 별표의 호(예: "제17조제1항, 별표 6 제2호")';
            COMMENT ON COLUMN "parking_requirement_rule"."sourceUrl" IS '출처 원문 URL';
            COMMENT ON COLUMN "parking_requirement_rule"."facilityText" IS '별표의 시설물 칸 원문';
            COMMENT ON COLUMN "parking_requirement_rule"."criteriaText" IS '별표의 설치기준 칸 원문';
            COMMENT ON COLUMN "parking_requirement_rule"."officialId" IS '법령일련번호·자치법규일련번호(법제처 MST)';
            COMMENT ON COLUMN "parking_requirement_rule"."promulgationNo" IS '공포번호';
            COMMENT ON COLUMN "parking_requirement_rule"."effectiveFrom" IS '이 규칙을 확인한 버전의 시행일';
            COMMENT ON COLUMN "parking_requirement_rule"."effectiveTo" IS '다음 버전 시행일 전날. null이면 현행';
            COMMENT ON COLUMN "parking_requirement_rule"."verificationStatus" IS '검증 상태(초안, 원문대조: 원문과 대조함, 승인: 실무자 승인, 폐기)';
            COMMENT ON COLUMN "parking_requirement_rule"."extractedBy" IS '추출 주체(AI·수동)';
            COMMENT ON COLUMN "parking_requirement_rule"."createdAt" IS '저장 일시'
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "parking_requirement_rule_version_uq" ON "parking_requirement_rule" (
                "jurisdiction",
                "effectiveFrom",
                "itemKey",
                "region"
            )
        `)
    await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "building_ordinance_clause" (
                "id" BIGSERIAL NOT NULL,
                "jurisdiction" character varying(32) COLLATE "C" NOT NULL,
                "ordinanceTitle" character varying(128) NOT NULL,
                "officialId" character varying(32) NOT NULL,
                "promulgationNo" character varying(32) NOT NULL,
                "effectiveFrom" date NOT NULL,
                "effectiveTo" date,
                "article" character varying(64) NOT NULL,
                "kind" character varying(16) NOT NULL,
                "metric" character varying(48) NOT NULL,
                "delegatedBy" jsonb NOT NULL,
                "citesRepealedProvision" boolean NOT NULL,
                "scope" jsonb,
                "condition" jsonb,
                "effect" jsonb,
                "obligation" character varying(8) NOT NULL,
                "sourceText" text NOT NULL,
                "sourceUrl" character varying(512) NOT NULL,
                "verificationStatus" character varying(16) NOT NULL DEFAULT '초안',
                "extractedBy" character varying(16) NOT NULL,
                "note" text,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_6500a713f950b81a35f5c3b3f04" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "building_ordinance_clause"."jurisdiction" IS '조례를 정한 지자체(예: "경상북도 김천시", "서울특별시")';
            COMMENT ON COLUMN "building_ordinance_clause"."ordinanceTitle" IS '조례명(예: "김천시 건축 조례")';
            COMMENT ON COLUMN "building_ordinance_clause"."officialId" IS '자치법규일련번호(법제처 MST). 버전마다 다르다';
            COMMENT ON COLUMN "building_ordinance_clause"."promulgationNo" IS '공포번호';
            COMMENT ON COLUMN "building_ordinance_clause"."effectiveFrom" IS '이 조문을 확인한 조례 버전의 시행일';
            COMMENT ON COLUMN "building_ordinance_clause"."effectiveTo" IS '다음 버전 시행일 전날. null이면 현행';
            COMMENT ON COLUMN "building_ordinance_clause"."article" IS '조·항·호 또는 별표(예: "제36조제1항", "제38조제1항제3호", "별표 3")';
            COMMENT ON COLUMN "building_ordinance_clause"."kind" IS '레코드 종류(한도, 조건부한도: 조건이 맞을 때 한도 대신 쓰는 다른 한도, 적용제외, 적용대상, 위임: 다른 계획에 맡김, 절차, 미구조화: 값을 읽지 못한 조문)';
            COMMENT ON COLUMN "building_ordinance_clause"."metric" IS '제한 항목(정북일조이격, 채광창이격, 인동거리, 최고층수, 최고높이, 최저층수, 최저높이, 맞벽층수, 가로구역최고높이, 채광높이비율, 높이완화)';
            COMMENT ON COLUMN "building_ordinance_clause"."delegatedBy" IS '위임한 상위 조문(예: ["건축법 제61조제1항", "건축법 시행령 제86조제1항"]). 조 번호가 시·군마다 달라 이것으로 항의 종류를 가린다';
            COMMENT ON COLUMN "building_ordinance_clause"."citesRepealedProvision" IS '2026-11-10 삭제된 건축법 시행령 제86조제1항을 인용하는지';
            COMMENT ON COLUMN "building_ordinance_clause"."scope" IS '적용 대상(용도지역·건축물 용도 등). null이면 상위 법령의 대상 그대로';
            COMMENT ON COLUMN "building_ordinance_clause"."condition" IS '적용 조건식(all·any·not·fact·manual). 엔진은 참·거짓·미정으로 평가하고 manual은 미정(검토필요)으로 본다. null이면 조건 없음';
            COMMENT ON COLUMN "building_ordinance_clause"."effect" IS '효과(예: {"tiers": [...]}, {"minDistanceM": "2"}). 수치는 10진 문자열, 비율은 분수 문자열("1/2")';
            COMMENT ON COLUMN "building_ordinance_clause"."obligation" IS '의무 정도(필수: 하여야 한다·적용하지 아니한다, 재량: 할 수 있다·적용하지 아니할 수 있다). 재량 면제는 자동으로 적용하지 않고 검토필요로 둔다';
            COMMENT ON COLUMN "building_ordinance_clause"."sourceText" IS '조문 원문(개정 표시 포함)';
            COMMENT ON COLUMN "building_ordinance_clause"."sourceUrl" IS '출처 원문 URL';
            COMMENT ON COLUMN "building_ordinance_clause"."verificationStatus" IS '검증 상태(초안: 자동 추출, 원문대조: 사람이 원문과 대조함, 승인: 실무자 승인, 폐기)';
            COMMENT ON COLUMN "building_ordinance_clause"."extractedBy" IS '추출 주체(AI·수동)';
            COMMENT ON COLUMN "building_ordinance_clause"."note" IS '비고(읽을 때 남긴 말)';
            COMMENT ON COLUMN "building_ordinance_clause"."createdAt" IS '저장 일시'
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "building_ordinance_clause_version_uq" ON "building_ordinance_clause" (
                "jurisdiction",
                "officialId",
                "effectiveFrom",
                "article",
                "metric",
                "kind"
            )
        `)
    await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "regulation_limit_rule" (
                "id" BIGSERIAL NOT NULL,
                "metric" character varying(32) COLLATE "C" NOT NULL,
                "zoningDistrict" character varying(32) COLLATE "C" NOT NULL,
                "authorityLevel" character varying(16) COLLATE "C" NOT NULL,
                "jurisdiction" character varying(32) COLLATE "C" NOT NULL,
                "maxPercent" numeric(7, 3) NOT NULL,
                "minPercent" numeric(7, 3),
                "conditionFlag" character varying(64),
                "conditionNote" character varying(255),
                "sourceTitle" character varying(128) NOT NULL,
                "sourceArticle" character varying(64) NOT NULL,
                "sourceUrl" character varying(512) NOT NULL,
                "sourceText" text NOT NULL,
                "officialId" character varying(32),
                "promulgationNo" character varying(32),
                "effectiveFrom" date NOT NULL,
                "effectiveTo" date,
                "verificationStatus" character varying(16) NOT NULL,
                "extractedBy" character varying(16) NOT NULL,
                "verifiedBy" character varying(64),
                "verifiedAt" TIMESTAMP WITH TIME ZONE,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_c1fee1ba25a0786f30b9b94f760" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "regulation_limit_rule"."metric" IS '한도 종류(건폐율, 용적률)';
            COMMENT ON COLUMN "regulation_limit_rule"."zoningDistrict" IS '용도지역명(브이월드·토지이음 표기)';
            COMMENT ON COLUMN "regulation_limit_rule"."authorityLevel" IS '규칙을 정한 법령 단계(시행령, 조례는 도시·군계획조례)';
            COMMENT ON COLUMN "regulation_limit_rule"."jurisdiction" IS '조례를 정한 지자체(예: "경상북도 김천시", "서울특별시"). 시행령: "전국"';
            COMMENT ON COLUMN "regulation_limit_rule"."maxPercent" IS '한도 상한(%)';
            COMMENT ON COLUMN "regulation_limit_rule"."minPercent" IS '위임 범위 하한(영 제85조의 "이상")';
            COMMENT ON COLUMN "regulation_limit_rule"."conditionFlag" IS '규칙이 적용되는 조건 구분. null이면 조건 없음';
            COMMENT ON COLUMN "regulation_limit_rule"."conditionNote" IS '적용 조건 설명';
            COMMENT ON COLUMN "regulation_limit_rule"."sourceTitle" IS '출처 법령·조례명';
            COMMENT ON COLUMN "regulation_limit_rule"."sourceArticle" IS '조·항·호(예: 제84조제1항제4호)';
            COMMENT ON COLUMN "regulation_limit_rule"."sourceUrl" IS '출처 원문 URL';
            COMMENT ON COLUMN "regulation_limit_rule"."sourceText" IS '원문 발췌(해당 호)';
            COMMENT ON COLUMN "regulation_limit_rule"."officialId" IS '법령ID·자치법규일련번호';
            COMMENT ON COLUMN "regulation_limit_rule"."promulgationNo" IS '공포번호';
            COMMENT ON COLUMN "regulation_limit_rule"."effectiveFrom" IS '이 규칙을 확인한 버전의 시행일';
            COMMENT ON COLUMN "regulation_limit_rule"."effectiveTo" IS '다음 버전 시행일 전날. null이면 현행';
            COMMENT ON COLUMN "regulation_limit_rule"."verificationStatus" IS '검증 상태(초안, 원문대조: 원문과 대조함, 승인: 실무자 승인, 폐기)';
            COMMENT ON COLUMN "regulation_limit_rule"."extractedBy" IS '추출 주체(AI·수동)';
            COMMENT ON COLUMN "regulation_limit_rule"."verifiedBy" IS '검증한 사람';
            COMMENT ON COLUMN "regulation_limit_rule"."verifiedAt" IS '검증 일시';
            COMMENT ON COLUMN "regulation_limit_rule"."createdAt" IS '저장 일시'
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "regulation_limit_rule_version_uq" ON "regulation_limit_rule" (
                "metric",
                "zoningDistrict",
                "authorityLevel",
                "jurisdiction",
                "effectiveFrom"
            )
        `)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP INDEX "public"."regulation_limit_rule_version_uq"
        `)
    await queryRunner.query(`
            DROP TABLE "regulation_limit_rule"
        `)
    await queryRunner.query(`
            DROP INDEX "public"."building_ordinance_clause_version_uq"
        `)
    await queryRunner.query(`
            DROP TABLE "building_ordinance_clause"
        `)
    await queryRunner.query(`
            DROP INDEX "public"."parking_requirement_rule_version_uq"
        `)
    await queryRunner.query(`
            DROP TABLE "parking_requirement_rule"
        `)
    await queryRunner.query(`
            DROP INDEX "public"."ordinances_local_government_idx"
        `)
    await queryRunner.query(`
            DROP INDEX "public"."ordinances_name_idx"
        `)
    await queryRunner.query(`
            DROP INDEX "public"."ordinances_serial_no_uq"
        `)
    await queryRunner.query(`
            DROP INDEX "public"."ordinances_ordinance_id_idx"
        `)
    await queryRunner.query(`
            DROP TABLE "ordinances"
        `)
    await queryRunner.query(`
            DROP INDEX "public"."laws_version_uq"
        `)
    await queryRunner.query(`
            DROP INDEX "public"."laws_law_id_idx"
        `)
    await queryRunner.query(`
            DROP TABLE "laws"
        `)
    await queryRunner.query(`
            DROP TABLE "height_regulation_snapshot"
        `)
  }
}
