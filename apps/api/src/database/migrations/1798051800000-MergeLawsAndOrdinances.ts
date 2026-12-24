import type {MigrationInterface, QueryRunner} from 'typeorm'

type ColumnComments = Record<string, string>

const DOCUMENT_COMMENTS: ColumnComments = {
  kind: '구분(법령, 자치법규)',
  sourceId:
    '법령ID 또는 자치법규ID. 같은 법령·자치법규의 모든 버전이 공유한다(예: 009294)',
  serialNo:
    '법령일련번호 또는 자치법규일련번호(MST). 버전마다 다르다. 법령은 시행일이 나뉘면 같은 번호가 여러 행이다',
  name: '법령명 또는 자치법규명',
  documentType:
    '법령구분명(법률, 대통령령 등) 또는 자치법규종류(조례, 규칙 등)',
  localGovernment: '지자체기관명(예: 경기도 수원시). 법령이면 null',
  ministry: '소관부처명. 공동 소관이면 쉼표로 이어진다. 자치법규면 null',
  promulgationDate: '공포일자',
  promulgationNo: '공포번호. 앞자리 0을 지키려고 문자열로 둔다(예: 01638)',
  effectiveDate:
    '시행일자. 시행 중인 버전은 이 값으로 고른다. 시행일을 모르는 옛 자치법규는 9999-12-31',
  revisionType: '제개정구분명(제정, 일부개정, 전부개정, 타법개정, 폐지 등)',
  revisionText: '개정문. 법제처가 주지 않았거나 본문을 받기 전이면 null',
  revisionReason: '제개정이유. 법제처가 주지 않았거나 본문을 받기 전이면 null',
  sourceUrl: '법제처 상세링크 경로. 인증키(OC)는 빼고 저장한다',
  lawStatus:
    '법령의 현행연혁코드(연혁, 시행예정, 현행). 조회 시점 기준이라 시행일이 지나면 시행예정이 현행으로 바뀐다. 자치법규면 null',
  abbreviation: '법령약칭명. 자치법규면 null',
  ministryCode: '소관부처코드. 공동 소관이면 쉼표로 이어진다. 자치법규면 null',
  selfOrOtherLaw: '자법타법여부. 자치법규면 null',
  jointOrdinanceInfo: '공동부령정보. 자치법규면 null',
  fieldName: '자치법규분야명. 법령이면 null',
  referenceDataType: '자치법규의 참조데이터구분. 법령이면 null',
  rawResponse:
    '법제처 본문 응답(법령은 법령, 자치법규는 LawService 아래). 인증키(OC)는 빼고 저장한다. 커서 평소 조회에서는 읽지 않는다. 본문을 받기 전이면 null',
  contentFetchedAt:
    '본문을 조문(legal_provision)으로 모두 저장한 일시. null이면 본문이 없는 버전이다',
  createdAt: '저장 일시',
  updatedAt: '수정 일시',
}

const PROVISION_COMMENTS: ColumnComments = {
  documentId: '이 조문이 든 법령·자치법규 버전(legal_document.id)',
  effectiveDate:
    '조문시행일자 또는 별표시행일자. 법령의 장·절·조·별표·서식에만 있다',
  revisionType:
    '조문제개정유형. 법제처가 버전의 제개정구분을 모든 조에 똑같이 주기도 하므로 바뀐 조인지는 isChanged로 본다. 법령의 장·절·조에만 있다',
  isChanged: '조문변경여부(이 버전에서 바뀐 조인지). 법령의 장·절·조에만 있다',
  movedFrom:
    '조문이동이전(옮기기 전의 조, 예: 제84조의2). 옮기지 않았으면 null',
  movedTo: '조문이동이후(옮긴 뒤의 조). 옮기지 않았으면 null',
  reference:
    '조문참고자료(예: [전문개정 2009.2.6]). 법령의 장·절·조에만 있다. 없으면 null',
  parentId:
    '상위 행(legal_provision.id). 장·조·별표·서식·부칙은 null. 조가 어느 장·절에 있는지는 sortOrder로 안다',
  kind: '종류(장, 절, 조, 항, 호, 목, 별표, 서식, 부칙)',
  path: '버전 안의 위치(예: 제4장제1절, 제84조제1항제4호, 제84조의2, 별표 24, 별지 제1호서식, 부칙 3). 규칙의 sourceArticle과 같은 표기. 부칙의 번호는 오래된 것부터 센 순서',
  title: '조·별표·서식의 제목 또는 부칙의 머리글. 없으면 null',
  text: '그 행 자신의 원문(개정 표시 포함). 아래 행의 글은 넣지 않는다. 파일로만 있는 별표·서식은 빈 문자열. 경로가 겹쳐 나누지 못한 조는 조 전체의 글',
  files:
    '별표·서식 파일의 형식과 주소([{format, url}]). 별표·서식이 아니면 null',
}

const CHANGE_COMMENTS: ColumnComments = {
  previousDocumentId: '바로 앞에 시행된 버전(legal_document.id)',
  documentId: '새 버전(legal_document.id). 새 버전마다 한 행만 있다',
}

// 아래는 되돌릴 때 쓰는 예전 주석이다
const LAW_COMMENTS: ColumnComments = {
  lawId: '법령ID. 같은 법령의 모든 버전이 공유한다(예: 009294)',
  lawSerialNo: '법령일련번호(MST). 버전마다 다르다',
  status:
    '현행연혁코드(연혁, 시행예정, 현행). 조회 시점 기준이라 시행일이 지나면 시행예정이 현행으로 바뀐다',
  name: '법령명한글',
  abbreviation: '법령약칭명',
  kindName: '법령구분명(법률·대통령령·국토교통부령 등)',
  ministryName: '소관부처명. 공동 소관이면 쉼표로 이어진다',
  ministryCode: '소관부처코드. 공동 소관이면 쉼표로 이어진다',
  promulgationNo: '공포번호. 앞자리 0을 지키려고 문자열로 둔다(예: 01638)',
  revisionType: '제개정구분명(제정·일부개정·타법개정 등)',
  promulgationDate: '공포일자',
  effectiveDate: '시행일자',
  selfOrOtherLaw: '자법타법여부',
  jointOrdinanceInfo: '공동부령정보',
  detailPath: '법령상세링크. 인증키(OC)는 빼고 저장한다',
  createdAt: '저장 일시',
  updatedAt: '수정 일시',
  contentFetchedAt:
    '본문을 조문(legal_provision)으로 모두 저장한 일시. null이면 본문이 없는 버전이다',
}

const ORDINANCE_COMMENTS: ColumnComments = {
  ordinanceId: '자치법규ID. 같은 자치법규의 모든 버전이 공유한다',
  ordinanceSerialNo: '자치법규일련번호(MST). 버전마다 다르다',
  name: '자치법규명',
  fieldName: '자치법규분야명',
  kindName: '자치법규종류(조례·규칙·훈령·고시 등)',
  localGovernmentName: '지자체기관명(예: 서울특별시, 경기도 수원시)',
  promulgationNo: '공포번호. 앞자리 0을 지키려고 문자열로 둔다',
  revisionType: '제개정구분명(제정·일부개정·전부개정 등)',
  referenceDataType: '참조데이터구분',
  promulgationDate: '공포일자',
  effectiveDate: '시행일자',
  detailPath: '자치법규상세링크. 인증키(OC)는 빼고 저장한다',
  createdAt: '저장 일시',
  updatedAt: '수정 일시',
  contentFetchedAt:
    '본문을 조문(legal_provision)으로 모두 저장한 일시. null이면 본문이 없는 버전이다',
  isLatestPromulgated:
    '가장 최근에 공포된 버전인지. 시행 중이라는 뜻이 아니다. 시행 중인 버전은 시행일자로 고른다',
}

const OLD_PROVISION_COMMENTS: ColumnComments = {
  parentId: '상위 행(legal_provision.id). 조·별표는 null',
  kind: '종류(조, 항, 호, 목, 별표)',
  path: '버전 안의 위치(예: 제84조제1항제4호, 제84조의2, 별표 24). 규칙의 sourceArticle과 같은 표기',
  title: '조 제목 또는 별표 제목. 없으면 null',
  text: '그 행 자신의 원문(개정 표시 포함). 아래 행의 글은 넣지 않는다. 파일로만 있는 별표는 빈 문자열. 경로가 겹쳐 나누지 못한 조는 조 전체의 글',
  files: '별표 파일의 형식과 주소([{format, url}]). 별표가 아니면 null',
  lawVersionId: '법령 버전(laws.id). 조례의 조문이면 null',
  ordinanceVersionId: '조례 버전(ordinances.id). 법령의 조문이면 null',
}

const OLD_CHANGE_COMMENTS: ColumnComments = {
  previousLawVersionId: '바로 앞에 시행된 법령 버전(laws.id). 조례면 null',
  lawVersionId: '새 법령 버전(laws.id). 조례면 null. 새 버전마다 한 행만 있다',
  previousOrdinanceVersionId:
    '바로 앞에 시행된 조례 버전(ordinances.id). 법령이면 null',
  ordinanceVersionId:
    '새 조례 버전(ordinances.id). 법령이면 null. 새 버전마다 한 행만 있다',
}

const setComments = async (
  queryRunner: QueryRunner,
  table: string,
  comments: ColumnComments,
): Promise<void> => {
  for (const [column, comment] of Object.entries(comments)) {
    await queryRunner.query(
      `COMMENT ON COLUMN "${table}"."${column}" IS '${comment.replaceAll("'", "''")}'`,
    )
  }
}

/** 옮기기 전과 뒤의 건수가 다르면 마이그레이션 전체를 되돌린다 */
const assertSameCount = async (
  queryRunner: QueryRunner,
  label: string,
  expected: string,
  actual: string,
): Promise<void> => {
  await queryRunner.query(`
            DO $$
            DECLARE
                expected bigint := (${expected});
                actual bigint := (${actual});
            BEGIN
                IF expected <> actual THEN
                    RAISE EXCEPTION '${label} 건수가 다릅니다: %, %', expected, actual;
                END IF;
            END $$
        `)
}

/**
 * laws와 ordinances를 legal_document 하나로 합친다. 구분은 kind(법령, 자치법규)로 한다.
 * - 두 테이블은 id가 겹치므로 새 id를 매기고, 일련번호와 시행일로 짝을 찾아 legal_provision과 legal_change의 외래키를 옮긴다.
 * - legal_provision의 id는 바꾸지 않아 regulation_limit_rule.provisionId가 그대로 맞는다.
 * - isLatestPromulgated는 옮기지 않는다. 같은 sourceId에서 공포일, 일련번호가 가장 늦은 버전으로 계산할 수 있다.
 * - 개정문, 원본 응답, 장·절·서식·부칙과 조문의 새 컬럼은 비어 있다. fill:legal-documents로 채운다.
 */
export class MergeLawsAndOrdinances1798051800000 implements MigrationInterface {
  name = 'MergeLawsAndOrdinances1798051800000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "legal_document" (
                "id" BIGSERIAL NOT NULL,
                "kind" character varying(8) NOT NULL,
                "sourceId" character varying(16) NOT NULL,
                "serialNo" character varying(16) NOT NULL,
                "name" character varying(255) NOT NULL,
                "documentType" character varying(32) NOT NULL,
                "localGovernment" character varying(64),
                "ministry" character varying(255),
                "promulgationDate" date NOT NULL,
                "promulgationNo" character varying(16) NOT NULL,
                "effectiveDate" date NOT NULL,
                "revisionType" character varying(16) NOT NULL,
                "revisionText" text,
                "revisionReason" text,
                "sourceUrl" character varying(512) NOT NULL,
                "lawStatus" character varying(16),
                "abbreviation" character varying(255),
                "ministryCode" character varying(255),
                "selfOrOtherLaw" character varying(16),
                "jointOrdinanceInfo" text,
                "fieldName" character varying(255),
                "referenceDataType" character varying(16),
                "rawResponse" jsonb,
                "contentFetchedAt" TIMESTAMP WITH TIME ZONE,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "legal_document_version_uq" UNIQUE ("kind", "serialNo", "effectiveDate"),
                CONSTRAINT "legal_document_kind_ck" CHECK (("kind" = '법령' AND "ministry" IS NOT NULL AND "lawStatus" IS NOT NULL AND "localGovernment" IS NULL) OR ("kind" = '자치법규' AND "localGovernment" IS NOT NULL AND "ministry" IS NULL AND "lawStatus" IS NULL)),
                CONSTRAINT "PK_950166ad59d051a80cad8337c76" PRIMARY KEY ("id")
            )
        `)
    await setComments(queryRunner, 'legal_document', DOCUMENT_COMMENTS)
    await queryRunner.query(`
            INSERT INTO "legal_document" (
                "kind", "sourceId", "serialNo", "name", "documentType", "ministry", "ministryCode",
                "promulgationDate", "promulgationNo", "effectiveDate", "revisionType", "sourceUrl",
                "lawStatus", "abbreviation", "selfOrOtherLaw", "jointOrdinanceInfo",
                "contentFetchedAt", "createdAt", "updatedAt"
            )
            SELECT '법령', "lawId", "lawSerialNo", "name", "kindName", "ministryName", "ministryCode",
                "promulgationDate", "promulgationNo", "effectiveDate", "revisionType", "detailPath",
                "status", "abbreviation", "selfOrOtherLaw", "jointOrdinanceInfo",
                "contentFetchedAt", "createdAt", "updatedAt"
            FROM "laws"
            ORDER BY "id"
        `)
    await queryRunner.query(`
            INSERT INTO "legal_document" (
                "kind", "sourceId", "serialNo", "name", "documentType", "localGovernment",
                "promulgationDate", "promulgationNo", "effectiveDate", "revisionType", "sourceUrl",
                "fieldName", "referenceDataType", "contentFetchedAt", "createdAt", "updatedAt"
            )
            SELECT '자치법규', "ordinanceId", "ordinanceSerialNo", "name", "kindName", "localGovernmentName",
                "promulgationDate", "promulgationNo", "effectiveDate", "revisionType", "detailPath",
                "fieldName", "referenceDataType", "contentFetchedAt", "createdAt", "updatedAt"
            FROM "ordinances"
            ORDER BY "id"
        `)
    await assertSameCount(
      queryRunner,
      'legal_document',
      'SELECT (SELECT count(*) FROM "laws") + (SELECT count(*) FROM "ordinances")',
      'SELECT count(*) FROM "legal_document"',
    )
    // 옛 id와 새 id의 짝. 트랜잭션이 끝나면 사라진다
    await queryRunner.query(`
            CREATE TEMPORARY TABLE "legal_document_id_map" ON COMMIT DROP AS
            SELECT '법령' AS "kind", law."id" AS "oldId", document."id" AS "newId"
            FROM "laws" law
            JOIN "legal_document" document ON document."kind" = '법령'
                AND document."serialNo" = law."lawSerialNo"
                AND document."effectiveDate" = law."effectiveDate"
            UNION ALL
            SELECT '자치법규', ordinance."id", document."id"
            FROM "ordinances" ordinance
            JOIN "legal_document" document ON document."kind" = '자치법규'
                AND document."serialNo" = ordinance."ordinanceSerialNo"
        `)

    await queryRunner.query(`
            ALTER TABLE "legal_provision"
            ADD COLUMN "documentId" bigint,
            ADD COLUMN "effectiveDate" date,
            ADD COLUMN "revisionType" character varying(16),
            ADD COLUMN "isChanged" boolean,
            ADD COLUMN "movedFrom" character varying(16),
            ADD COLUMN "movedTo" character varying(16),
            ADD COLUMN "reference" text
        `)
    await queryRunner.query(`
            UPDATE "legal_provision" provision
            SET "documentId" = map."newId"
            FROM "legal_document_id_map" map
            WHERE map."oldId" = COALESCE(provision."lawVersionId", provision."ordinanceVersionId")
                AND map."kind" = CASE WHEN provision."lawVersionId" IS NULL THEN '자치법규' ELSE '법령' END
        `)
    await queryRunner.query(`
            ALTER TABLE "legal_change"
            ADD COLUMN "previousDocumentId" bigint,
            ADD COLUMN "documentId" bigint
        `)
    await queryRunner.query(`
            UPDATE "legal_change" change
            SET "previousDocumentId" = previous."newId",
                "documentId" = next."newId"
            FROM "legal_document_id_map" previous, "legal_document_id_map" next
            WHERE next."kind" = CASE WHEN change."lawVersionId" IS NULL THEN '자치법규' ELSE '법령' END
                AND previous."kind" = next."kind"
                AND next."oldId" = COALESCE(change."lawVersionId", change."ordinanceVersionId")
                AND previous."oldId" = COALESCE(change."previousLawVersionId", change."previousOrdinanceVersionId")
        `)

    // 짝을 찾지 못한 행이 있으면 NOT NULL에서 멈춘다. 옛 컬럼을 지우면 그 컬럼의 외래키, 인덱스, CHECK도 함께 사라진다
    await queryRunner.query(`
            ALTER TABLE "legal_provision"
            ALTER COLUMN "documentId" SET NOT NULL,
            DROP CONSTRAINT "legal_provision_version_ck",
            DROP COLUMN "lawVersionId",
            DROP COLUMN "ordinanceVersionId",
            ADD CONSTRAINT "legal_provision_path_uq" UNIQUE ("documentId", "path"),
            ADD CONSTRAINT "legal_provision_document_fk" FOREIGN KEY ("documentId") REFERENCES "legal_document" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `)
    await queryRunner.query(`
            ALTER TABLE "legal_change"
            ALTER COLUMN "previousDocumentId" SET NOT NULL,
            ALTER COLUMN "documentId" SET NOT NULL,
            DROP CONSTRAINT "legal_change_version_ck",
            DROP COLUMN "previousLawVersionId",
            DROP COLUMN "lawVersionId",
            DROP COLUMN "previousOrdinanceVersionId",
            DROP COLUMN "ordinanceVersionId",
            ADD CONSTRAINT "legal_change_previous_document_fk" FOREIGN KEY ("previousDocumentId") REFERENCES "legal_document" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
            ADD CONSTRAINT "legal_change_document_fk" FOREIGN KEY ("documentId") REFERENCES "legal_document" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX "legal_change_document_uq" ON "legal_change" ("documentId")
        `)
    await queryRunner.query(`
            CREATE INDEX "legal_document_source_idx" ON "legal_document" ("kind", "sourceId", "effectiveDate")
        `)
    await queryRunner.query(`
            CREATE INDEX "legal_document_effective_date_idx" ON "legal_document" ("kind", "effectiveDate")
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX "legal_document_ordinance_serial_no_uq" ON "legal_document" ("serialNo")
            WHERE "kind" = '자치법규'
        `)
    await setComments(queryRunner, 'legal_provision', PROVISION_COMMENTS)
    await setComments(queryRunner, 'legal_change', CHANGE_COMMENTS)
    await queryRunner.query(`DROP TABLE "laws"`)
    await queryRunner.query(`DROP TABLE "ordinances"`)
  }

  /**
   * 되돌리면 새로 생긴 값(개정문, 제개정이유, 원본 응답, 장·절·서식·부칙 행, 조문의 시행일·변경 여부 등)이 사라진다.
   * laws와 ordinances의 id는 예전 값이 아니라 legal_document의 id가 된다. 외래키는 모두 이 id로 맞춘다.
   */
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "laws" (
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
                "contentFetchedAt" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "PK_44cb27c4edaa03da5e06d635432" PRIMARY KEY ("id")
            )
        `)
    await queryRunner.query(`
            CREATE TABLE "ordinances" (
                "id" BIGSERIAL NOT NULL,
                "ordinanceId" character varying(16) NOT NULL,
                "ordinanceSerialNo" character varying(16) NOT NULL,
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
                "contentFetchedAt" TIMESTAMP WITH TIME ZONE,
                "isLatestPromulgated" boolean NOT NULL,
                CONSTRAINT "PK_80dc8ca9f9cc150b3efc1529c9b" PRIMARY KEY ("id")
            )
        `)
    await queryRunner.query(`
            INSERT INTO "laws" (
                "id", "lawId", "lawSerialNo", "status", "name", "abbreviation", "kindName", "ministryName", "ministryCode",
                "promulgationNo", "revisionType", "promulgationDate", "effectiveDate", "selfOrOtherLaw", "jointOrdinanceInfo",
                "detailPath", "createdAt", "updatedAt", "contentFetchedAt"
            )
            SELECT "id", "sourceId", "serialNo", "lawStatus", "name", "abbreviation", "documentType", "ministry", COALESCE("ministryCode", ''),
                "promulgationNo", "revisionType", "promulgationDate", "effectiveDate", "selfOrOtherLaw", "jointOrdinanceInfo",
                "sourceUrl", "createdAt", "updatedAt", "contentFetchedAt"
            FROM "legal_document"
            WHERE "kind" = '법령'
        `)
    await queryRunner.query(`
            INSERT INTO "ordinances" (
                "id", "ordinanceId", "ordinanceSerialNo", "name", "fieldName", "kindName", "localGovernmentName",
                "promulgationNo", "revisionType", "referenceDataType", "promulgationDate", "effectiveDate",
                "detailPath", "createdAt", "updatedAt", "contentFetchedAt", "isLatestPromulgated"
            )
            SELECT "id", "sourceId", "serialNo", "name", "fieldName", "documentType", "localGovernment",
                "promulgationNo", "revisionType", "referenceDataType", "promulgationDate", "effectiveDate",
                "sourceUrl", "createdAt", "updatedAt", "contentFetchedAt",
                row_number() OVER (PARTITION BY "sourceId" ORDER BY "promulgationDate" DESC, "serialNo"::bigint DESC) = 1
            FROM "legal_document"
            WHERE "kind" = '자치법규'
        `)
    await assertSameCount(
      queryRunner,
      'laws와 ordinances',
      'SELECT count(*) FROM "legal_document"',
      'SELECT (SELECT count(*) FROM "laws") + (SELECT count(*) FROM "ordinances")',
    )
    await queryRunner.query(`
            SELECT setval('laws_id_seq', (SELECT max("id") + 1 FROM "legal_document"), false),
                setval('ordinances_id_seq', (SELECT max("id") + 1 FROM "legal_document"), false)
        `)
    await queryRunner.query(
      `CREATE INDEX "laws_law_id_idx" ON "laws" ("lawId")`,
    )
    await queryRunner.query(
      `CREATE UNIQUE INDEX "laws_version_uq" ON "laws" ("lawSerialNo", "effectiveDate")`,
    )
    await queryRunner.query(
      `CREATE UNIQUE INDEX "ordinances_latest_promulgated_uq" ON "ordinances" ("ordinanceId") WHERE "isLatestPromulgated"`,
    )
    await queryRunner.query(
      `CREATE INDEX "ordinances_local_government_idx" ON "ordinances" ("localGovernmentName")`,
    )
    await queryRunner.query(
      `CREATE INDEX "ordinances_name_idx" ON "ordinances" ("name")`,
    )
    await queryRunner.query(
      `CREATE INDEX "ordinances_ordinance_id_idx" ON "ordinances" ("ordinanceId")`,
    )
    await queryRunner.query(
      `CREATE UNIQUE INDEX "ordinances_serial_no_uq" ON "ordinances" ("ordinanceSerialNo")`,
    )
    await setComments(queryRunner, 'laws', LAW_COMMENTS)
    await setComments(queryRunner, 'ordinances', ORDINANCE_COMMENTS)

    await queryRunner.query(`
            DELETE FROM "legal_provision" WHERE "kind" IN ('장', '절', '서식', '부칙')
        `)
    await queryRunner.query(`
            ALTER TABLE "legal_provision"
            ADD COLUMN "lawVersionId" bigint,
            ADD COLUMN "ordinanceVersionId" bigint
        `)
    await queryRunner.query(`
            UPDATE "legal_provision" provision
            SET "lawVersionId" = CASE WHEN document."kind" = '법령' THEN document."id" END,
                "ordinanceVersionId" = CASE WHEN document."kind" = '자치법규' THEN document."id" END
            FROM "legal_document" document
            WHERE document."id" = provision."documentId"
        `)
    await queryRunner.query(`
            ALTER TABLE "legal_provision"
            DROP COLUMN "documentId",
            DROP COLUMN "effectiveDate",
            DROP COLUMN "revisionType",
            DROP COLUMN "isChanged",
            DROP COLUMN "movedFrom",
            DROP COLUMN "movedTo",
            DROP COLUMN "reference",
            ADD CONSTRAINT "legal_provision_version_ck" CHECK (("lawVersionId" IS NULL) <> ("ordinanceVersionId" IS NULL)),
            ADD CONSTRAINT "legal_provision_law_version_fk" FOREIGN KEY ("lawVersionId") REFERENCES "laws" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
            ADD CONSTRAINT "legal_provision_ordinance_version_fk" FOREIGN KEY ("ordinanceVersionId") REFERENCES "ordinances" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX "legal_provision_law_path_uq" ON "legal_provision" ("lawVersionId", "path")
            WHERE "lawVersionId" IS NOT NULL
        `)
    await queryRunner.query(`
            CREATE UNIQUE INDEX "legal_provision_ordinance_path_uq" ON "legal_provision" ("ordinanceVersionId", "path")
            WHERE "ordinanceVersionId" IS NOT NULL
        `)
    await queryRunner.query(`
            ALTER TABLE "legal_change"
            ADD COLUMN "previousLawVersionId" bigint,
            ADD COLUMN "lawVersionId" bigint,
            ADD COLUMN "previousOrdinanceVersionId" bigint,
            ADD COLUMN "ordinanceVersionId" bigint
        `)
    await queryRunner.query(`
            UPDATE "legal_change" change
            SET "previousLawVersionId" = CASE WHEN document."kind" = '법령' THEN change."previousDocumentId" END,
                "lawVersionId" = CASE WHEN document."kind" = '법령' THEN change."documentId" END,
                "previousOrdinanceVersionId" = CASE WHEN document."kind" = '자치법규' THEN change."previousDocumentId" END,
                "ordinanceVersionId" = CASE WHEN document."kind" = '자치법규' THEN change."documentId" END
            FROM "legal_document" document
            WHERE document."id" = change."documentId"
        `)
    await queryRunner.query(`
            ALTER TABLE "legal_change"
            DROP COLUMN "previousDocumentId",
            DROP COLUMN "documentId",
            ADD CONSTRAINT "legal_change_version_ck" CHECK (("lawVersionId" IS NULL) <> ("ordinanceVersionId" IS NULL)
                AND ("lawVersionId" IS NULL) = ("previousLawVersionId" IS NULL)
                AND ("ordinanceVersionId" IS NULL) = ("previousOrdinanceVersionId" IS NULL)),
            ADD CONSTRAINT "legal_change_law_version_fk" FOREIGN KEY ("lawVersionId") REFERENCES "laws" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
            ADD CONSTRAINT "legal_change_previous_law_version_fk" FOREIGN KEY ("previousLawVersionId") REFERENCES "laws" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
            ADD CONSTRAINT "legal_change_ordinance_version_fk" FOREIGN KEY ("ordinanceVersionId") REFERENCES "ordinances" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
            ADD CONSTRAINT "legal_change_previous_ordinance_version_fk" FOREIGN KEY ("previousOrdinanceVersionId") REFERENCES "ordinances" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `)
    await queryRunner.query(
      `CREATE UNIQUE INDEX "legal_change_law_version_uq" ON "legal_change" ("lawVersionId")`,
    )
    await queryRunner.query(
      `CREATE UNIQUE INDEX "legal_change_ordinance_version_uq" ON "legal_change" ("ordinanceVersionId")`,
    )
    await setComments(queryRunner, 'legal_provision', OLD_PROVISION_COMMENTS)
    await setComments(queryRunner, 'legal_change', OLD_CHANGE_COMMENTS)
    await queryRunner.query(`DROP TABLE "legal_document"`)
  }
}
