import {Column, Entity, PrimaryGeneratedColumn} from 'typeorm'

@Entity({
  schema: 'ops',
  name: 'migrations',
  synchronize: false,
  comment:
    '기본 TypeORM 연결에서 적용한 DB 마이그레이션을 기록해 중복 실행을 방지한다.',
})
export class OpsMigration {
  @PrimaryGeneratedColumn({
    type: 'integer',
    primaryKeyConstraintName: 'PK_8c82d7f526340ab734260ea46be',
    comment: '마이그레이션 적용 이력의 행 번호',
  })
  id: number

  @Column({
    type: 'bigint',
    comment:
      '마이그레이션 이름에 포함된 생성 시각 값(Unix 밀리초). 실제 실행 시각과 구분한다',
  })
  timestamp: string

  @Column({comment: '적용한 마이그레이션 클래스 이름'})
  name: string
}
