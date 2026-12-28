import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {ProvisionText} from './provision-text.entity'
import {Provision} from './provision.entity'

export type ProvisionLinkType = '위임' | '인용' | '예외' | '별표'
export type ProvisionLinkOrigin = '법제처' | '본문' | '사람'

@Entity({
  name: 'provision_link',
  comment:
    '조문의 글이 다른 조문을 위임받거나 인용하는 연결. 법이 바뀌었을 때 시행령·조례·별표로 영향을 따라간다.',
})
@Unique('provision_link_uq', ['fromTextId', 'toProvisionId', 'type'])
@Index('provision_link_to_ix', ['toProvisionId'])
export class ProvisionLink {
  @PrimaryGeneratedColumn('identity', {type: 'bigint', comment: '내부 번호'})
  id: string

  @Column({
    type: 'bigint',
    comment:
      '의존하는 쪽의 글(provision_text.id, 예: 김천 조례 제34조). 글에 붙이므로 과거의 연결도 남는다',
  })
  fromTextId: string

  @ManyToOne(() => ProvisionText, {onDelete: 'CASCADE', nullable: false})
  @JoinColumn({name: 'fromTextId'})
  fromText: ProvisionText

  @Column({
    type: 'bigint',
    comment: '기준이 되는 자리(provision.id, 예: 건축법 제58조)',
  })
  toProvisionId: string

  @ManyToOne(() => Provision, {onDelete: 'RESTRICT', nullable: false})
  @JoinColumn({name: 'toProvisionId'})
  toProvision: Provision

  @Column({
    type: 'text',
    comment:
      '연결 종류(위임, 인용, 예외, 별표). 종류마다 따라가는 깊이가 다르다. 예외는 가리키는 조문의 적용을 빼거나 바꾸는 인용이며, 애매하면 예외로 둔다',
  })
  type: ProvisionLinkType

  @Column({
    type: 'text',
    comment:
      '연결을 찾은 곳(법제처, 본문, 사람). 사람이 넣은 연결은 개정돼도 새 글로 옮겨 적는다',
  })
  origin: ProvisionLinkOrigin
}
