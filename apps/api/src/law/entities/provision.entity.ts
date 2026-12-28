import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {Law} from './law.entity'

@Entity({
  name: 'provision',
  comment:
    '조문의 자리. "건축법 제58조"처럼 버전과 상관없는 주소로, 조와 별표 단위다. 개정돼도 끊기지 않아 연결과 규칙이 외래 키로 가리킨다.',
})
@Unique('provision_path_uq', ['lawId', 'path'])
export class Provision {
  @PrimaryGeneratedColumn('identity', {type: 'bigint', comment: '내부 번호'})
  id: string

  @Column({type: 'bigint', comment: '어느 법의 조문인지(law.id)'})
  lawId: string

  @ManyToOne(() => Law, {onDelete: 'RESTRICT', nullable: false})
  @JoinColumn({name: 'lawId'})
  law: Law

  @Column({
    type: 'text',
    comment:
      '법 안의 위치(예: 제58조, 제80조의2, 별표 4, 부칙). 조 번호 없이 법 이름만 가리킬 때는 "전체"',
  })
  path: string
}
