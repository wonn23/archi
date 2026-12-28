import type {AdministrativeRuleSummary, LegalSearchResult} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

export class AdministrativeRuleSummaryDto implements AdministrativeRuleSummary {
  @ApiProperty({
    description: '행정규칙일련번호. 버전마다 다르다',
    example: '2100000252038',
  })
  administrativeRuleSerialNo: string

  @ApiProperty({
    description: '행정규칙ID. 개정돼도 바뀌지 않는다',
    example: '33959',
  })
  administrativeRuleId: string

  @ApiProperty({description: '행정규칙명', example: '오피스텔 건축기준'})
  name: string

  @ApiProperty({
    description:
      '법제처 현행연혁구분(현행, 연혁). 아직 시행하지 않은 버전도 연혁으로 오므로 시행 여부는 시행일자로 판단한다',
    example: '현행',
  })
  status: string

  @ApiProperty({
    description: '부처 이름이 붙은 행정규칙 종류',
    example: '국토교통부고시',
  })
  kindName: string

  @ApiProperty({description: '소관부처', example: '국토교통부'})
  ministryName: string

  @ApiProperty({description: '발령번호', example: '2024-1066'})
  issueNo: string

  @ApiProperty({description: '제개정 구분', example: '일부개정'})
  revisionType: string

  @ApiProperty({description: '발령일자(YYYY-MM-DD)', example: '2024-12-30'})
  issuedDate: string

  @ApiProperty({
    description:
      '시행일자(YYYY-MM-DD). 시행일을 정하지 않은 것은 9999-12-31로 온다',
    example: '2024-12-30',
  })
  effectiveDate: string

  @ApiProperty({
    description: '법제처 원문 주소',
    example: 'https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000252038',
  })
  sourceUrl: string
}

export class AdministrativeRuleSearchResultDto implements LegalSearchResult<AdministrativeRuleSummary> {
  @ApiProperty({description: '모든 쪽을 합친 전체 건수', example: 1})
  totalCount: number

  @ApiProperty({
    description: '이 쪽의 행정규칙',
    type: [AdministrativeRuleSummaryDto],
  })
  items: AdministrativeRuleSummaryDto[]
}
