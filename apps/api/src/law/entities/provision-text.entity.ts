import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {Provision} from './provision.entity'

export interface ProvisionItem {
  path: string
  text: string
}

export interface ProvisionFile {
  format: string
  url: string
  storagePath: string
  sha256: string
}

@Entity({
  name: 'provision_text',
  comment:
    '조문의 자리에 적힌 글. 내용이 같으면 여러 버전이 한 행을 함께 써서, 바뀌었는지를 행 번호 비교로 알 수 있다.',
})
@Unique('provision_text_uq', ['provisionId', 'contentHash'])
export class ProvisionText {
  @PrimaryGeneratedColumn('identity', {type: 'bigint', comment: '내부 번호'})
  id: string

  @Column({type: 'bigint', comment: '어느 자리의 글인지(provision.id)'})
  provisionId: string

  @ManyToOne(() => Provision, {onDelete: 'RESTRICT', nullable: false})
  @JoinColumn({name: 'provisionId'})
  provision: Provision

  @Column({
    type: 'text',
    comment: '조·별표의 제목. 글이 빈 별표도 제목은 온다',
  })
  title: string

  @Column({
    type: 'text',
    comment:
      '조 전체 글. 파일뿐인 별표는 파일에서 뽑은 글, 못 뽑으면 빈 문자열. 검색 대상이다',
  })
  body: string

  @Column({
    type: 'jsonb',
    default: [],
    comment:
      '항·호·목으로 나눈 결과([{path, text}]). 바뀐 항을 보여 주고 근거 위치를 표시한다',
  })
  items: ProvisionItem[]

  @Column({
    type: 'jsonb',
    default: [],
    comment:
      '별표 파일과 조문 속 그림([{format, url, storagePath, sha256}]). url은 화면에 거는 법제처 파일 주소, storagePath는 우리가 보관한 원본의 저장소 안 경로(예: annex/47150/별표4.hwp)',
  })
  files: ProvisionFile[]

  @Column({
    type: 'text',
    comment:
      '개정 표시를 뺀 글과 그림의 SHA-256. 글을 못 뽑은 파일은 파일의 SHA-256, 없어진 조문은 "DELETED"',
  })
  contentHash: string
}
