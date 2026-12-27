import {Column, Entity, PrimaryGeneratedColumn} from 'typeorm'

@Entity({
  schema: 'ops',
  name: 'schema_history',
  synchronize: false,
  comment:
    '법규 원장·검색·검토 기록 등 법규 DB 구조에 적용한 마이그레이션 이력을 보존한다.',
})
export class OpsSchemaHistory {
  @PrimaryGeneratedColumn({
    type: 'integer',
    primaryKeyConstraintName: 'PK_86dd3dcb54de7d4801eeabb3d1b',
    comment: '법규 DB 구조 변경 이력의 행 번호',
  })
  id: number

  @Column({
    type: 'bigint',
    comment: '마이그레이션 식별에 쓰는 생성 시각 값(Unix 밀리초)',
  })
  timestamp: string

  @Column({comment: '적용된 법규 DB 마이그레이션 클래스 이름'})
  name: string
}
