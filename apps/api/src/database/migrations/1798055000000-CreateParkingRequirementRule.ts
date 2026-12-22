import {Table, type MigrationInterface, type QueryRunner} from 'typeorm'

const TABLE = 'parking_requirement_rule'

/** 부설주차장 설치기준 규칙 테이블을 만든다. 개발 DB는 DB_SYNC로 이미 만들어졌을 수 있어 있으면 넘어간다. */
export class CreateParkingRequirementRule1798055000000 implements MigrationInterface {
  name = 'CreateParkingRequirementRule1798055000000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: TABLE,
        columns: [
          {
            name: 'id',
            type: 'bigint',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'authorityLevel',
            type: 'varchar',
            length: '16',
            comment: '규칙을 정한 법령 단계(시행령, 조례)',
          },
          {
            name: 'jurisdiction',
            type: 'varchar',
            length: '32',
            comment:
              '조례를 정한 지자체(예: "경상북도 김천시"). 시행령: "전국"',
          },
          {
            name: 'itemKey',
            type: 'varchar',
            length: '32',
            comment:
              '별표 안의 항목(예: "제2호", 한 호를 나누면 "제2호-2", "비고1-가")',
          },
          {
            name: 'region',
            type: 'varchar',
            length: '8',
            comment: '조례가 기준을 나누는 구역(전체, 동지역, 읍면지역)',
          },
          {
            name: 'uses',
            type: 'json',
            comment: '적용 용도(건축법 시행령 별표 1의 분류 이름)',
          },
          {
            name: 'excludedUses',
            type: 'json',
            comment: '적용 용도 가운데 이 호에서 빼는 용도',
          },
          {
            name: 'formula',
            type: 'json',
            comment:
              '계산 방법(면적구간·면제·별도기준). 수치는 10진 문자열이나 분수 문자열("2000/150")',
          },
          {
            name: 'reviewConditions',
            type: 'json',
            comment: '맞으면 확인필요로 두는 예외 조건과 사유',
          },
          {
            name: 'managementZones',
            type: 'json',
            comment: '조례가 설치대상으로 정한 관리지역(주차장법 제19조제1항)',
          },
          {
            name: 'sourceTitle',
            type: 'varchar',
            length: '128',
            comment: '출처 법령·조례명',
          },
          {
            name: 'sourceArticle',
            type: 'varchar',
            length: '64',
            comment: '조문과 별표의 호(예: "제17조제1항, 별표 6 제2호")',
          },
          {
            name: 'sourceUrl',
            type: 'varchar',
            length: '512',
            comment: '출처 원문 URL',
          },
          {
            name: 'facilityText',
            type: 'text',
            comment: '별표의 시설물 칸 원문',
          },
          {
            name: 'criteriaText',
            type: 'text',
            comment: '별표의 설치기준 칸 원문',
          },
          {
            name: 'officialId',
            type: 'varchar',
            length: '32',
            comment: '법령일련번호·자치법규일련번호(법제처 MST)',
          },
          {
            name: 'promulgationNo',
            type: 'varchar',
            length: '32',
            comment: '공포번호',
          },
          {
            name: 'effectiveFrom',
            type: 'date',
            comment: '이 규칙을 확인한 버전의 시행일',
          },
          {
            name: 'effectiveTo',
            type: 'date',
            isNullable: true,
            comment: '다음 버전 시행일 전날. null이면 현행',
          },
          {
            name: 'verificationStatus',
            type: 'varchar',
            length: '16',
            comment:
              '검증 상태(초안, 원문대조: 원문과 대조함, 승인: 실무자 승인, 폐기)',
          },
          {
            name: 'extractedBy',
            type: 'varchar',
            length: '16',
            comment: '추출 주체(AI·수동)',
          },
          {
            name: 'createdAt',
            type: 'datetime',
            precision: 6,
            default: 'CURRENT_TIMESTAMP(6)',
            comment: '저장 일시',
          },
        ],
        indices: [
          {
            name: 'parking_requirement_rule_version_uq',
            columnNames: ['jurisdiction', 'effectiveFrom', 'itemKey', 'region'],
            isUnique: true,
          },
        ],
      }),
      true,
    )
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable(TABLE)
  }
}
