import type {MigrationInterface, QueryRunner} from 'typeorm'

const TABLES = [
  'regulation_limit_rule',
  'parking_requirement_rule',
  'building_ordinance_clause',
  'setback_rule',
  'open_space_rule',
  'legal_change',
]

const SCHEMA_SQL = `
  CREATE TABLE building_ordinance_clause (
      id bigint NOT NULL,
      jurisdiction character varying(32) NOT NULL COLLATE pg_catalog."C",
      "ordinanceTitle" character varying(128) NOT NULL,
      "officialId" character varying(32) NOT NULL,
      "promulgationNo" character varying(32) NOT NULL,
      "effectiveFrom" date NOT NULL,
      "effectiveTo" date,
      article character varying(64) NOT NULL,
      kind character varying(16) NOT NULL,
      metric character varying(48) NOT NULL,
      "delegatedBy" jsonb NOT NULL,
      "citesRepealedProvision" boolean NOT NULL,
      scope jsonb,
      condition jsonb,
      effect jsonb,
      obligation character varying(8) NOT NULL,
      "sourceText" text NOT NULL,
      "sourceUrl" character varying(512) NOT NULL,
      "verificationStatus" character varying(16) DEFAULT '초안' NOT NULL,
      "extractedBy" character varying(16) NOT NULL,
      note text,
      "createdAt" timestamp with time zone DEFAULT now() NOT NULL
  );
  COMMENT ON COLUMN building_ordinance_clause.jurisdiction IS '조례를 정한 지자체(예: "경상북도 김천시", "서울특별시")';
  COMMENT ON COLUMN building_ordinance_clause."ordinanceTitle" IS '조례명(예: "김천시 건축 조례")';
  COMMENT ON COLUMN building_ordinance_clause."officialId" IS '자치법규일련번호(법제처 MST). 버전마다 다르다';
  COMMENT ON COLUMN building_ordinance_clause."promulgationNo" IS '공포번호';
  COMMENT ON COLUMN building_ordinance_clause."effectiveFrom" IS '이 조문을 확인한 조례 버전의 시행일';
  COMMENT ON COLUMN building_ordinance_clause."effectiveTo" IS '다음 버전 시행일 전날. null이면 현행';
  COMMENT ON COLUMN building_ordinance_clause.article IS '조·항·호 또는 별표(예: "제36조제1항", "제38조제1항제3호", "별표 3")';
  COMMENT ON COLUMN building_ordinance_clause.kind IS '레코드 종류(한도, 조건부한도: 조건이 맞을 때 한도 대신 쓰는 다른 한도, 적용제외, 적용대상, 위임: 다른 계획에 맡김, 절차, 미구조화: 값을 읽지 못한 조문)';
  COMMENT ON COLUMN building_ordinance_clause.metric IS '제한 항목(정북일조이격, 채광창이격, 인동거리, 최고층수, 최고높이, 최저층수, 최저높이, 맞벽층수, 가로구역최고높이, 채광높이비율, 높이완화)';
  COMMENT ON COLUMN building_ordinance_clause."delegatedBy" IS '위임한 상위 조문(예: ["건축법 제61조제1항", "건축법 시행령 제86조제1항"]). 조 번호가 시·군마다 달라 이것으로 항의 종류를 가린다';
  COMMENT ON COLUMN building_ordinance_clause."citesRepealedProvision" IS '2026-11-10 삭제된 건축법 시행령 제86조제1항을 인용하는지';
  COMMENT ON COLUMN building_ordinance_clause.scope IS '적용 대상(용도지역·건축물 용도 등). null이면 상위 법령의 대상 그대로';
  COMMENT ON COLUMN building_ordinance_clause.condition IS '적용 조건식(all·any·not·fact·manual). 엔진은 참·거짓·미정으로 평가하고 manual은 미정(검토필요)으로 본다. null이면 조건 없음';
  COMMENT ON COLUMN building_ordinance_clause.effect IS '효과(예: {"tiers": [...]}, {"minDistanceM": "2"}). 수치는 10진 문자열, 비율은 분수 문자열("1/2")';
  COMMENT ON COLUMN building_ordinance_clause.obligation IS '의무 정도(필수: 하여야 한다·적용하지 아니한다, 재량: 할 수 있다·적용하지 아니할 수 있다). 재량 면제는 자동으로 적용하지 않고 검토필요로 둔다';
  COMMENT ON COLUMN building_ordinance_clause."sourceText" IS '조문 원문(개정 표시 포함)';
  COMMENT ON COLUMN building_ordinance_clause."sourceUrl" IS '출처 원문 URL';
  COMMENT ON COLUMN building_ordinance_clause."verificationStatus" IS '검증 상태(초안: 자동 추출, 원문대조: 사람이 원문과 대조함, 승인: 실무자 승인, 폐기)';
  COMMENT ON COLUMN building_ordinance_clause."extractedBy" IS '추출 주체(AI·수동)';
  COMMENT ON COLUMN building_ordinance_clause.note IS '비고(읽을 때 남긴 말)';
  COMMENT ON COLUMN building_ordinance_clause."createdAt" IS '저장 일시';
  CREATE SEQUENCE building_ordinance_clause_id_seq;
  ALTER SEQUENCE building_ordinance_clause_id_seq OWNED BY building_ordinance_clause.id;
  CREATE TABLE legal_change (
      id bigint NOT NULL,
      "effectiveDate" date NOT NULL,
      changes jsonb NOT NULL,
      "detectedAt" timestamp with time zone DEFAULT now() NOT NULL,
      "notifiedAt" timestamp with time zone,
      "effectiveNotifiedAt" timestamp with time zone,
      "previousDocumentId" bigint NOT NULL,
      "documentId" bigint NOT NULL
  );
  COMMENT ON COLUMN legal_change."effectiveDate" IS '새 버전의 시행일';
  COMMENT ON COLUMN legal_change.changes IS '바뀐 조문([{path, kind: 추가·수정·삭제, previousProvisionId, provisionId}]). 부칙만 바뀌었으면 빈 배열';
  COMMENT ON COLUMN legal_change."detectedAt" IS '발견 일시';
  COMMENT ON COLUMN legal_change."notifiedAt" IS '슬랙으로 알린 일시. null이면 아직 알리지 않았다. 처음 확인할 때 이미 저장돼 있던 버전은 알린 것으로 적는다';
  COMMENT ON COLUMN legal_change."effectiveNotifiedAt" IS '시행일이 된 뒤 다시 알린 일시. 처음 알린 날이 이미 시행일 이후면 notifiedAt과 함께 적는다';
  COMMENT ON COLUMN legal_change."previousDocumentId" IS '바로 앞에 시행된 버전(legal_document.id)';
  COMMENT ON COLUMN legal_change."documentId" IS '새 버전(legal_document.id). 새 버전마다 한 행만 있다';
  CREATE SEQUENCE legal_change_id_seq;
  ALTER SEQUENCE legal_change_id_seq OWNED BY legal_change.id;
  CREATE TABLE open_space_rule (
      id bigint NOT NULL,
      "authorityLevel" character varying(16) NOT NULL COLLATE pg_catalog."C",
      jurisdiction character varying(32) NOT NULL COLLATE pg_catalog."C",
      "itemKey" character varying(32) NOT NULL,
      targets jsonb NOT NULL,
      "areaBase" character varying(16) NOT NULL,
      ratio jsonb,
      installation jsonb,
      relaxation jsonb,
      "landscapingIncluded" character varying(16) NOT NULL,
      notes jsonb NOT NULL,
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
      "createdAt" timestamp with time zone DEFAULT now() NOT NULL
  );
  COMMENT ON COLUMN open_space_rule."authorityLevel" IS '규칙을 정한 법령 단계(법률, 시행령, 조례)';
  COMMENT ON COLUMN open_space_rule.jurisdiction IS '조례를 정한 지자체(예: "경상북도 김천시"). 법률·시행령: "전국"';
  COMMENT ON COLUMN open_space_rule."itemKey" IS '조 번호(예: "제29조")';
  COMMENT ON COLUMN open_space_rule.targets IS '설치 대상 용도(건축법 시행령 별표 1의 이름)와 최소 바닥면적(㎡, 10진 문자열)';
  COMMENT ON COLUMN open_space_rule."areaBase" IS '규모와 비율을 정하는 기준 면적(용도별바닥면적, 연면적합계)';
  COMMENT ON COLUMN open_space_rule.ratio IS '대지면적에 대한 의무 비율(단일·면적구간·용도별, %, 10진 문자열). 법률·시행령은 null';
  COMMENT ON COLUMN open_space_rule.installation IS '설치 기준(최대 개소 수, 1개소 최소 면적, 최소 폭, 필로티 유효높이). 조례에 없으면 null';
  COMMENT ON COLUMN open_space_rule.relaxation IS '완화 산식 종류·상한 배수와 원문. 완화 규정이 없으면 null';
  COMMENT ON COLUMN open_space_rule."landscapingIncluded" IS '조경면적 산입(가능, 불가, 조건부, 규정없음)';
  COMMENT ON COLUMN open_space_rule.notes IS '다른 컬럼으로 옮기지 못한 산입 기준·예외의 요약';
  COMMENT ON COLUMN open_space_rule."sourceTitle" IS '출처 법령·조례명';
  COMMENT ON COLUMN open_space_rule."sourceArticle" IS '조문(예: "제29조제1항부터 제4항까지")';
  COMMENT ON COLUMN open_space_rule."sourceUrl" IS '출처 원문 URL';
  COMMENT ON COLUMN open_space_rule."sourceText" IS '조문 원문';
  COMMENT ON COLUMN open_space_rule."officialId" IS '법령일련번호·자치법규일련번호(법제처 MST)';
  COMMENT ON COLUMN open_space_rule."promulgationNo" IS '공포번호';
  COMMENT ON COLUMN open_space_rule."effectiveFrom" IS '이 규칙을 확인한 버전의 시행일';
  COMMENT ON COLUMN open_space_rule."effectiveTo" IS '다음 버전 시행일 전날. null이면 현행';
  COMMENT ON COLUMN open_space_rule."verificationStatus" IS '검증 상태(초안, 원문대조: 원문과 대조함, 승인: 실무자 승인, 폐기)';
  COMMENT ON COLUMN open_space_rule."extractedBy" IS '추출 주체(AI·수동)';
  COMMENT ON COLUMN open_space_rule."createdAt" IS '저장 일시';
  CREATE SEQUENCE open_space_rule_id_seq;
  ALTER SEQUENCE open_space_rule_id_seq OWNED BY open_space_rule.id;
  CREATE TABLE parking_requirement_rule (
      id bigint NOT NULL,
      "authorityLevel" character varying(16) NOT NULL COLLATE pg_catalog."C",
      jurisdiction character varying(32) NOT NULL COLLATE pg_catalog."C",
      "itemKey" character varying(32) NOT NULL,
      region character varying(8) NOT NULL,
      uses jsonb NOT NULL,
      "excludedUses" jsonb NOT NULL,
      formula jsonb NOT NULL,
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
      "createdAt" timestamp with time zone DEFAULT now() NOT NULL
  );
  COMMENT ON COLUMN parking_requirement_rule."authorityLevel" IS '규칙을 정한 법령 단계(시행령, 조례)';
  COMMENT ON COLUMN parking_requirement_rule.jurisdiction IS '조례를 정한 지자체(예: "경상북도 김천시"). 시행령: "전국"';
  COMMENT ON COLUMN parking_requirement_rule."itemKey" IS '별표 안의 항목(예: "제2호", 한 호를 나누면 "제2호-2", "비고1-가")';
  COMMENT ON COLUMN parking_requirement_rule.region IS '조례가 기준을 나누는 구역(전체, 동지역, 읍면지역)';
  COMMENT ON COLUMN parking_requirement_rule.uses IS '적용 용도(건축법 시행령 별표 1의 분류 이름)';
  COMMENT ON COLUMN parking_requirement_rule."excludedUses" IS '적용 용도 가운데 이 호에서 빼는 용도';
  COMMENT ON COLUMN parking_requirement_rule.formula IS '계산 방법(면적구간·면제·별도기준). 수치는 10진 문자열이나 분수 문자열("2000/150")';
  COMMENT ON COLUMN parking_requirement_rule."reviewConditions" IS '맞으면 확인필요로 두는 예외 조건과 사유';
  COMMENT ON COLUMN parking_requirement_rule."managementZones" IS '조례가 설치대상으로 정한 관리지역(주차장법 제19조제1항)';
  COMMENT ON COLUMN parking_requirement_rule."sourceTitle" IS '출처 법령·조례명';
  COMMENT ON COLUMN parking_requirement_rule."sourceArticle" IS '조문과 별표의 호(예: "제17조제1항, 별표 6 제2호")';
  COMMENT ON COLUMN parking_requirement_rule."sourceUrl" IS '출처 원문 URL';
  COMMENT ON COLUMN parking_requirement_rule."facilityText" IS '별표의 시설물 칸 원문';
  COMMENT ON COLUMN parking_requirement_rule."criteriaText" IS '별표의 설치기준 칸 원문';
  COMMENT ON COLUMN parking_requirement_rule."officialId" IS '법령일련번호·자치법규일련번호(법제처 MST)';
  COMMENT ON COLUMN parking_requirement_rule."promulgationNo" IS '공포번호';
  COMMENT ON COLUMN parking_requirement_rule."effectiveFrom" IS '이 규칙을 확인한 버전의 시행일';
  COMMENT ON COLUMN parking_requirement_rule."effectiveTo" IS '다음 버전 시행일 전날. null이면 현행';
  COMMENT ON COLUMN parking_requirement_rule."verificationStatus" IS '검증 상태(초안, 원문대조: 원문과 대조함, 승인: 실무자 승인, 폐기)';
  COMMENT ON COLUMN parking_requirement_rule."extractedBy" IS '추출 주체(AI·수동)';
  COMMENT ON COLUMN parking_requirement_rule."createdAt" IS '저장 일시';
  CREATE SEQUENCE parking_requirement_rule_id_seq;
  ALTER SEQUENCE parking_requirement_rule_id_seq OWNED BY parking_requirement_rule.id;
  CREATE TABLE regulation_limit_rule (
      id bigint NOT NULL,
      metric character varying(32) NOT NULL COLLATE pg_catalog."C",
      "zoningDistrict" character varying(32) NOT NULL COLLATE pg_catalog."C",
      "authorityLevel" character varying(16) NOT NULL COLLATE pg_catalog."C",
      jurisdiction character varying(32) NOT NULL COLLATE pg_catalog."C",
      "maxPercent" numeric(7,3) NOT NULL,
      "minPercent" numeric(7,3),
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
      "verifiedAt" timestamp with time zone,
      "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
      "provisionId" bigint,
      provisos jsonb DEFAULT '[]'::jsonb NOT NULL
  );
  COMMENT ON COLUMN regulation_limit_rule.metric IS '한도 종류(건폐율, 용적률)';
  COMMENT ON COLUMN regulation_limit_rule."zoningDistrict" IS '용도지역명(브이월드·토지이음 표기)';
  COMMENT ON COLUMN regulation_limit_rule."authorityLevel" IS '규칙을 정한 법령 단계(시행령, 조례는 도시·군계획조례)';
  COMMENT ON COLUMN regulation_limit_rule.jurisdiction IS '조례를 정한 지자체(예: "경상북도 김천시", "서울특별시"). 시행령: "전국"';
  COMMENT ON COLUMN regulation_limit_rule."maxPercent" IS '한도 상한(%)';
  COMMENT ON COLUMN regulation_limit_rule."minPercent" IS '위임 범위 하한(영 제85조의 "이상")';
  COMMENT ON COLUMN regulation_limit_rule."conditionFlag" IS '규칙이 적용되는 조건 구분. null이면 조건 없음';
  COMMENT ON COLUMN regulation_limit_rule."conditionNote" IS '적용 조건 설명';
  COMMENT ON COLUMN regulation_limit_rule."sourceTitle" IS '출처 법령·조례명';
  COMMENT ON COLUMN regulation_limit_rule."sourceArticle" IS '조·항·호(예: 제84조제1항제4호)';
  COMMENT ON COLUMN regulation_limit_rule."sourceUrl" IS '출처 원문 URL';
  COMMENT ON COLUMN regulation_limit_rule."sourceText" IS '원문 발췌(해당 호)';
  COMMENT ON COLUMN regulation_limit_rule."officialId" IS '법령ID·자치법규일련번호';
  COMMENT ON COLUMN regulation_limit_rule."promulgationNo" IS '공포번호';
  COMMENT ON COLUMN regulation_limit_rule."effectiveFrom" IS '이 규칙을 확인한 버전의 시행일';
  COMMENT ON COLUMN regulation_limit_rule."effectiveTo" IS '다음 버전 시행일 전날. null이면 현행';
  COMMENT ON COLUMN regulation_limit_rule."verificationStatus" IS '검증 상태(초안, 원문대조: 원문과 대조함, 승인: 실무자 승인, 폐기)';
  COMMENT ON COLUMN regulation_limit_rule."extractedBy" IS '추출 주체(AI·수동)';
  COMMENT ON COLUMN regulation_limit_rule."verifiedBy" IS '검증한 사람';
  COMMENT ON COLUMN regulation_limit_rule."verifiedAt" IS '검증 일시';
  COMMENT ON COLUMN regulation_limit_rule."createdAt" IS '저장 일시';
  COMMENT ON COLUMN regulation_limit_rule."provisionId" IS '근거 조문(legal_provision.id). 수치를 확인한 그 버전의 조문을 가리킨다. 조문·시행일·원문이 모두 맞지 않아 연결하지 못했으면 null';
  COMMENT ON COLUMN regulation_limit_rule.provisos IS '안내로만 보여 주는 단서 목록([{kind: 종류(한도변경, 적용제외), condition: 조건, maxPercent: 그때의 상한(%), sourceText: 단서 원문}]). 한도 계산과 산출 상태에는 쓰지 않는다';
  CREATE SEQUENCE regulation_limit_rule_id_seq;
  ALTER SEQUENCE regulation_limit_rule_id_seq OWNED BY regulation_limit_rule.id;
  CREATE TABLE setback_rule (
      id bigint NOT NULL,
      "authorityLevel" character varying(16) NOT NULL COLLATE pg_catalog."C",
      jurisdiction character varying(32) NOT NULL COLLATE pg_catalog."C",
      boundary character varying(16) NOT NULL,
      "itemKey" character varying(32) NOT NULL,
      uses jsonb NOT NULL,
      "excludedUses" jsonb NOT NULL,
      "minFloorAreaSqm" numeric(12,2),
      "maxFloorAreaSqm" numeric(12,2),
      zones jsonb NOT NULL,
      "excludedZones" jsonb NOT NULL,
      conditions jsonb NOT NULL,
      "isFallback" boolean NOT NULL,
      "distanceM" numeric(5,2),
      "maxDistanceM" numeric(5,2),
      "measuredFrom" character varying(16) NOT NULL,
      "facilityText" text NOT NULL,
      "criteriaText" text NOT NULL,
      notes jsonb NOT NULL,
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
      "createdAt" timestamp with time zone DEFAULT now() NOT NULL
  );
  COMMENT ON COLUMN setback_rule."authorityLevel" IS '규칙을 정한 법령 단계(법률, 시행령, 조례)';
  COMMENT ON COLUMN setback_rule.jurisdiction IS '조례를 정한 지자체(예: "경상북도 김천시"). 법률·시행령: "전국"';
  COMMENT ON COLUMN setback_rule.boundary IS '거리를 재기 시작하는 선(건축선, 인접대지경계선)';
  COMMENT ON COLUMN setback_rule."itemKey" IS '별표의 위치(예: "제1호다목-1")';
  COMMENT ON COLUMN setback_rule.uses IS '대상 용도(건축법 시행령 별표 1의 이름). 비면 모든 용도';
  COMMENT ON COLUMN setback_rule."excludedUses" IS '대상에서 빼는 용도';
  COMMENT ON COLUMN setback_rule."minFloorAreaSqm" IS '해당 용도 바닥면적 합계의 하한(㎡, 이상). 없으면 null';
  COMMENT ON COLUMN setback_rule."maxFloorAreaSqm" IS '해당 용도 바닥면적 합계의 상한(㎡, 미만). 없으면 null';
  COMMENT ON COLUMN setback_rule.zones IS '적용하는 용도지역. 비면 제한 없음';
  COMMENT ON COLUMN setback_rule."excludedZones" IS '제외하는 용도지역. 비면 제한 없음';
  COMMENT ON COLUMN setback_rule.conditions IS '용도·면적·용도지역 밖의 조건(종류, 이름, 맞으면적용·맞으면제외, 층수). 모두 "그리고"로 본다';
  COMMENT ON COLUMN setback_rule."isFallback" IS '"그 밖의 모든 건축물"인지. 다른 행이 하나도 맞지 않을 때만 쓴다';
  COMMENT ON COLUMN setback_rule."distanceM" IS '띄어야 할 거리(m). 시행령은 조례가 정할 수 있는 범위의 하한. 다른 법을 따르라고만 적었으면 null';
  COMMENT ON COLUMN setback_rule."maxDistanceM" IS '조례가 정할 수 있는 범위의 상한(m). 조례는 null';
  COMMENT ON COLUMN setback_rule."measuredFrom" IS '거리를 재는 건축물의 위치(건축물각부분, 외벽선, 처마선)';
  COMMENT ON COLUMN setback_rule."facilityText" IS '별표의 대상 칸 원문';
  COMMENT ON COLUMN setback_rule."criteriaText" IS '별표의 기준 칸 원문';
  COMMENT ON COLUMN setback_rule.notes IS '심의 완화 등 다른 컬럼으로 옮기지 못한 단서';
  COMMENT ON COLUMN setback_rule."sourceTitle" IS '출처 법령·조례명';
  COMMENT ON COLUMN setback_rule."sourceArticle" IS '조문과 별표(예: "제34조, 별표 4")';
  COMMENT ON COLUMN setback_rule."sourceUrl" IS '출처 원문 URL';
  COMMENT ON COLUMN setback_rule."sourceText" IS '조문과 별표 원문';
  COMMENT ON COLUMN setback_rule."officialId" IS '법령일련번호·자치법규일련번호(법제처 MST)';
  COMMENT ON COLUMN setback_rule."promulgationNo" IS '공포번호';
  COMMENT ON COLUMN setback_rule."effectiveFrom" IS '이 규칙을 확인한 버전의 시행일';
  COMMENT ON COLUMN setback_rule."effectiveTo" IS '다음 버전 시행일 전날. null이면 현행';
  COMMENT ON COLUMN setback_rule."verificationStatus" IS '검증 상태(초안, 원문대조: 원문과 대조함, 승인: 실무자 승인, 폐기)';
  COMMENT ON COLUMN setback_rule."extractedBy" IS '추출 주체(AI·수동)';
  COMMENT ON COLUMN setback_rule."createdAt" IS '저장 일시';
  CREATE SEQUENCE setback_rule_id_seq;
  ALTER SEQUENCE setback_rule_id_seq OWNED BY setback_rule.id;
  ALTER TABLE building_ordinance_clause ALTER COLUMN id SET DEFAULT nextval('building_ordinance_clause_id_seq');
  ALTER TABLE legal_change ALTER COLUMN id SET DEFAULT nextval('legal_change_id_seq');
  ALTER TABLE open_space_rule ALTER COLUMN id SET DEFAULT nextval('open_space_rule_id_seq');
  ALTER TABLE parking_requirement_rule ALTER COLUMN id SET DEFAULT nextval('parking_requirement_rule_id_seq');
  ALTER TABLE regulation_limit_rule ALTER COLUMN id SET DEFAULT nextval('regulation_limit_rule_id_seq');
  ALTER TABLE setback_rule ALTER COLUMN id SET DEFAULT nextval('setback_rule_id_seq');
  ALTER TABLE legal_change ADD CONSTRAINT "PK_3a227f2ec79603b3d317da7dfbd" PRIMARY KEY (id);
  ALTER TABLE parking_requirement_rule ADD CONSTRAINT "PK_3c9e9c2275b27ad25f9c6578e1f" PRIMARY KEY (id);
  ALTER TABLE building_ordinance_clause ADD CONSTRAINT "PK_6500a713f950b81a35f5c3b3f04" PRIMARY KEY (id);
  ALTER TABLE open_space_rule ADD CONSTRAINT "PK_777890cbcfe37105b3c60f331b9" PRIMARY KEY (id);
  ALTER TABLE regulation_limit_rule ADD CONSTRAINT "PK_c1fee1ba25a0786f30b9b94f760" PRIMARY KEY (id);
  ALTER TABLE setback_rule ADD CONSTRAINT "PK_f705c67d99fc665309999c9f973" PRIMARY KEY (id);
  CREATE UNIQUE INDEX building_ordinance_clause_version_uq ON building_ordinance_clause (jurisdiction, "officialId", "effectiveFrom", article, metric, kind);
  CREATE UNIQUE INDEX legal_change_document_uq ON legal_change ("documentId");
  CREATE UNIQUE INDEX open_space_rule_version_uq ON open_space_rule (jurisdiction, "effectiveFrom", "itemKey");
  CREATE UNIQUE INDEX parking_requirement_rule_version_uq ON parking_requirement_rule (jurisdiction, "effectiveFrom", "itemKey", region);
  CREATE INDEX regulation_limit_rule_provision_idx ON regulation_limit_rule ("provisionId");
  CREATE UNIQUE INDEX regulation_limit_rule_version_uq ON regulation_limit_rule (metric, "zoningDistrict", "authorityLevel", jurisdiction, "effectiveFrom");
  CREATE UNIQUE INDEX setback_rule_version_uq ON setback_rule (jurisdiction, "effectiveFrom", "itemKey");
  ALTER TABLE legal_change ADD CONSTRAINT legal_change_document_fk FOREIGN KEY ("documentId") REFERENCES legal_document(id) ON DELETE RESTRICT;
  ALTER TABLE legal_change ADD CONSTRAINT legal_change_previous_document_fk FOREIGN KEY ("previousDocumentId") REFERENCES legal_document(id) ON DELETE RESTRICT;
  ALTER TABLE regulation_limit_rule ADD CONSTRAINT regulation_limit_rule_provision_fk FOREIGN KEY ("provisionId") REFERENCES legal_provision(id) ON DELETE RESTRICT;;
`

/**
 * 통합 DB에서 stage의 표를 비추는 읽기용 뷰였던 규칙 5개와 개정 이력을, 같은 행이 든 api의 표로 바꾼다.
 * 규칙 시드와 매일 개정 확인이 새 행을 넣고 고칠 수 있게 하기 위함이다. stage의 표는 그대로 둔다.
 * 이미 표이면 넘어간다. 뷰와 새 표의 소유자로 실행해야 한다.
 */
export class MakeRuleTablesWritable1798330000000 implements MigrationInterface {
  name = 'MakeRuleTablesWritable1798330000000'

  async up(queryRunner: QueryRunner): Promise<void> {
    if (!(await this.isView(queryRunner))) return
    for (const table of TABLES)
      await queryRunner.query(`ALTER VIEW "${table}" RENAME TO "${table}_view"`)
    await queryRunner.query(SCHEMA_SQL)
    for (const table of TABLES) {
      const columns = await this.columnsOf(queryRunner, table)
      // 예전 문서와 이어지지 않은 개정 이력은 화면과 알림이 쓰지 못해 옮기지 않는다
      const filter =
        table === 'legal_change' ? 'WHERE "documentId" IS NOT NULL' : ''
      await queryRunner.query(
        `INSERT INTO "${table}" (${columns}) SELECT ${columns} FROM "${table}_view" ${filter}`,
      )
      await queryRunner.query(
        `SELECT setval('${table}_id_seq', (SELECT coalesce(max("id"), 0) + 1 FROM "${table}"), false)`,
      )
      await queryRunner.query(`DROP VIEW "${table}_view"`)
    }
  }

  // 표로 바꾼 뒤에 넣거나 고친 행은 사라진다
  async down(queryRunner: QueryRunner): Promise<void> {
    const [{exists}] = await queryRunner.query(
      `SELECT to_regclass('stage.setback_rule') IS NOT NULL "exists"`,
    )
    if (!exists || (await this.isView(queryRunner))) return
    for (const table of TABLES) {
      const columns = await this.columnsOf(queryRunner, table)
      await queryRunner.query(`DROP TABLE "${table}"`)
      await queryRunner.query(
        `CREATE VIEW "${table}" AS SELECT ${columns} FROM stage."${table}"`,
      )
    }
  }

  private async isView(queryRunner: QueryRunner): Promise<boolean> {
    const [row] = await queryRunner.query(
      `SELECT relkind = 'v' "isView" FROM pg_class WHERE oid = to_regclass('setback_rule')`,
    )
    return !!row?.isView
  }

  private async columnsOf(
    queryRunner: QueryRunner,
    table: string,
  ): Promise<string> {
    const [{columns}] = await queryRunner.query(
      `SELECT string_agg(quote_ident(attname), ', ' ORDER BY attnum) "columns"
       FROM pg_attribute WHERE attrelid = to_regclass($1) AND attnum > 0 AND NOT attisdropped`,
      [table],
    )
    return columns
  }
}
