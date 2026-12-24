import type {
  LegalAnnex,
  LegalAnnexFile,
  LegalArticle,
  LegalBlock,
  LegalDocumentContent,
  LegalSupplement,
} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

export class LegalBlockDto implements LegalBlock {
  @ApiProperty({
    description: '들여쓰기 단계. 조·항 0, 호 1, 목 2, 세목 3',
    example: 1,
  })
  depth: number

  @ApiProperty({
    description: '글. 그림이면 null',
    type: String,
    nullable: true,
    example: '1. 주차환경개선지구의 지정구역의 10퍼센트 이상을 변경하는 경우',
  })
  text: string | null

  @ApiProperty({
    description: '법제처가 이미지로만 주는 수식·그림의 주소. 글이면 null',
    type: String,
    nullable: true,
    example: null,
  })
  imageUrl: string | null
}

export class LegalArticleDto implements LegalArticle {
  @ApiProperty({description: '문서 안에서 겹치지 않는 값', example: '3'})
  key: string

  @ApiProperty({
    description: '조 번호. 장·절 제목이면 null',
    type: String,
    nullable: true,
    example: '제2조의2',
  })
  number: string | null

  @ApiProperty({
    description: '조 제목, 또는 장·절 제목 전체',
    example: '정의',
  })
  title: string

  @ApiProperty({
    description:
      '조문 시행일자(YYYY-MM-DD). 법제처가 주지 않으면(자치법규 등) null',
    type: String,
    nullable: true,
    example: '2026-11-12',
  })
  effectiveDate: string | null

  @ApiProperty({
    description: '조문 참고자료(신설·개정·이동 이력). 없으면 null',
    type: String,
    nullable: true,
    example: '[전문개정 2008.10.29]',
  })
  reference: string | null

  @ApiProperty({description: '조문 내용', type: [LegalBlockDto]})
  blocks: LegalBlockDto[]
}

export class LegalAnnexFileDto implements LegalAnnexFile {
  @ApiProperty({description: '파일 형식', example: 'PDF'})
  format: string

  @ApiProperty({
    description: '법제처 파일 주소',
    example: 'https://www.law.go.kr/LSW/flDownload.do?flSeq=168270377',
  })
  url: string
}

export class LegalAnnexDto implements LegalAnnex {
  @ApiProperty({description: '문서 안에서 겹치지 않는 값', example: '000100E'})
  key: string

  @ApiProperty({
    description: '별표·서식 번호와 제목',
    example: '[별표 1] 부설주차장의 설치대상 시설물 종류 및 설치기준',
  })
  title: string

  @ApiProperty({
    description:
      '별표 시행일자(YYYY-MM-DD). 법제처가 주지 않으면(자치법규 등) null',
    type: String,
    nullable: true,
    example: '2026-11-12',
  })
  effectiveDate: string | null

  @ApiProperty({
    description: '별표 내용. 파일로만 제공되면 비어 있다',
    type: [LegalBlockDto],
  })
  blocks: LegalBlockDto[]

  @ApiProperty({description: '내려받을 파일', type: [LegalAnnexFileDto]})
  files: LegalAnnexFileDto[]
}

export class LegalSupplementDto implements LegalSupplement {
  @ApiProperty({
    description: '문서 안에서 겹치지 않는 값',
    example: '2026022721413',
  })
  key: string

  @ApiProperty({
    description: '부칙 앞머리',
    example: '부칙 <제21413호,2026.2.27>',
  })
  title: string

  @ApiProperty({description: '부칙 내용', type: [LegalBlockDto]})
  blocks: LegalBlockDto[]
}

export class LegalDocumentDto implements LegalDocumentContent {
  @ApiProperty({description: '법령명·자치법규명', example: '주차장법'})
  title: string

  @ApiProperty({description: '소관부처 또는 지자체', example: '국토교통부'})
  organization: string

  @ApiProperty({description: '제개정 구분', example: '일부개정'})
  revisionType: string

  @ApiProperty({description: '공포번호', example: '21413'})
  promulgationNo: string

  @ApiProperty({description: '공포일자(YYYY-MM-DD)', example: '2026-02-27'})
  promulgationDate: string

  @ApiProperty({description: '시행일자(YYYY-MM-DD)', example: '2026-08-28'})
  effectiveDate: string

  @ApiProperty({
    description: '법제처 원문 주소',
    example: 'https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=283743&efYd=20260828',
  })
  sourceUrl: string

  @ApiProperty({
    description: '조문과 장·절 제목을 원문 순서대로 담은 목록',
    type: [LegalArticleDto],
  })
  articles: LegalArticleDto[]

  @ApiProperty({description: '별표·서식', type: [LegalAnnexDto]})
  annexes: LegalAnnexDto[]

  @ApiProperty({
    description: '부칙. 최근 부칙부터',
    type: [LegalSupplementDto],
  })
  supplements: LegalSupplementDto[]
}
