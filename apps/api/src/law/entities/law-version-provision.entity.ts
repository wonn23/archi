import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {LawVersion} from './law-version.entity'
import {ProvisionText} from './provision-text.entity'
import {Provision} from './provision.entity'

export type LawVersionProvisionOrigin = '원문' | '병합' | '사람'

@Entity({
  name: 'law_version_provision',
  comment:
    '어느 시행본의 어느 자리에 어느 글이 효력 있는지 잇는다. 앞 버전과 비교하면 신설·변경·삭제가 나온다. API가 준 본문과 다를 수 있다.',
})
@Unique('law_version_provision_uq', ['lawVersionId', 'provisionId'])
@Index('law_version_provision_text_ix', ['textId'])
export class LawVersionProvision {
  @PrimaryGeneratedColumn('identity', {type: 'bigint', comment: '내부 번호'})
  id: string

  @Column({type: 'bigint', comment: '어느 시행본인지(law_version.id)'})
  lawVersionId: string

  @ManyToOne(() => LawVersion, {onDelete: 'CASCADE', nullable: false})
  @JoinColumn({name: 'lawVersionId'})
  lawVersion: LawVersion

  @Column({
    type: 'bigint',
    comment:
      '어느 자리인지(provision.id). 한 시행본에 한 자리는 한 번만 나온다',
  })
  provisionId: string

  @ManyToOne(() => Provision, {onDelete: 'RESTRICT', nullable: false})
  @JoinColumn({name: 'provisionId'})
  provision: Provision

  @Column({
    type: 'bigint',
    comment: '그 시행일에 효력 있는 글(provision_text.id)',
  })
  textId: string

  @ManyToOne(() => ProvisionText, {onDelete: 'RESTRICT', nullable: false})
  @JoinColumn({name: 'textId'})
  text: ProvisionText

  @Column({
    type: 'text',
    default: '원문',
    comment:
      '글의 출처(원문: API 그대로, 병합: 다른 공포본의 글을 이음, 사람: 직접 정함). 다시 계산할 때 사람이 정한 것은 덮어쓰지 않는다',
  })
  origin: LawVersionProvisionOrigin
}
