import {Column, Entity, PrimaryGeneratedColumn, Unique} from 'typeorm'

export type LawKind = '법령' | '행정규칙' | '자치법규'

@Entity({
  name: 'law',
  comment:
    '법 하나에 한 행. 개정돼도 늘지 않는다. 규칙과 연결이 버전이 아니라 "건축법"이라는 법 자체를 가리킬 기준점이다.',
})
@Unique('law_official_uq', ['kind', 'officialId'])
export class Law {
  @PrimaryGeneratedColumn('identity', {type: 'bigint', comment: '내부 번호'})
  id: string

  @Column({
    type: 'text',
    comment:
      '구분(법령, 행정규칙, 자치법규). 세 종류의 번호 체계가 달라 officialId와 함께 있어야 법을 구분한다',
  })
  kind: LawKind

  @Column({
    type: 'text',
    comment:
      '법령ID, 행정규칙ID 또는 자치법규ID. 개정돼도 같은 번호라 새 버전을 같은 법에 붙일 수 있다',
  })
  officialId: string

  @Column({
    type: 'text',
    comment: '지금 이름. 아직 본문을 받지 않은 법도 이름을 보여 준다',
    collation: 'C',
  })
  name: string

  @Column({
    type: 'text',
    nullable: true,
    comment:
      '법제처가 정한 약칭(국토계획법 시행령). 약칭이 없는 법령과 행정규칙·자치법규는 null',
  })
  abbreviation: string | null

  @Column({
    type: 'text',
    default: '',
    comment:
      '관할 지역코드. PNU의 공통 앞자리(김천 47150, 천안 4413, 서울 11). 법령은 빈 문자열. 주소로 관할 조례를 고른다',
  })
  regionCode: string

  @Column({
    type: 'boolean',
    default: false,
    comment:
      '매일 개정을 확인할 법인지. 규칙의 근거가 되는 법은 true, 연결 때문에 이름만 만든 법은 false',
  })
  isTracked: boolean

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '개정을 마지막으로 확인한 시각. 확인이 멈춘 것을 화면에 알린다',
  })
  lastCheckedAt: Date | null

  @Column({
    type: 'text',
    nullable: true,
    comment: '마지막 확인이 실패한 이유. 성공하면 null',
  })
  lastError: string | null
}
