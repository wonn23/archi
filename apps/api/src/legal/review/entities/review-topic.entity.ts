import {Column, Entity, PrimaryGeneratedColumn, Unique} from 'typeorm'

@Entity({
  name: 'review_topic',
  comment:
    '신축 검토에서 빠짐없이 확인할 주제(용도, 주차, 공개공지 등)와 검색에 쓰는 비슷한 말을 저장한다.',
})
@Unique('review_topic_code_uq', ['code'])
export class ReviewTopic {
  @PrimaryGeneratedColumn({type: 'bigint', comment: '검토 주제 ID'})
  id: string

  @Column({length: 16, comment: '주제를 구분하는 코드(예: 04, 건폐율)'})
  code: string

  @Column({length: 64, comment: '화면에 보이는 주제 이름(예: 대지 안의 공지)'})
  label: string

  @Column({
    type: 'jsonb',
    default: [],
    comment: '같은 주제로 찾을 비슷한 말(예: ["이격거리", "대지안의공지"])',
  })
  aliases: string[]

  @Column({
    type: 'jsonb',
    default: [],
    comment: '판단에 필요한 입력값 이름(예: ["연면적㎡", "용도지역"])',
  })
  inputs: string[]

  @Column({
    type: 'text',
    nullable: true,
    comment: '입력값을 얻으려고 사용자에게 물을 말. 없으면 null',
  })
  question: string | null

  @Column({type: 'int', comment: '화면에 보이는 순서'})
  sortOrder: number
}
