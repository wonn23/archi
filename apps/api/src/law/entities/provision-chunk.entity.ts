import {Column, Entity, Index, PrimaryGeneratedColumn, Unique} from 'typeorm'

@Entity({
  comment:
    '조문과 별표의 글을 검색하기 좋은 길이로 나눈 조각. 질문과 뜻이 비슷한 조각은 벡터로, 같은 단어가 든 조각은 낱말로 찾는다.',
})
@Unique('provision_chunk_uq', ['textId', 'embeddingModel', 'seq'])
export class ProvisionChunk {
  @PrimaryGeneratedColumn({type: 'bigint', comment: '내부 번호'})
  id: string

  @Column({type: 'bigint', comment: '어느 글의 조각인지(provision_text.id)'})
  textId: string

  @Column({type: 'int', comment: '같은 글 안에서 조각의 순서. 0부터 센다'})
  seq: number

  @Column({
    type: 'text',
    comment:
      '조각의 글. 첫 줄에 법 이름과 조문·별표 제목을 붙이며, 이 글을 그대로 임베딩한다',
  })
  content: string

  @Column({
    type: 'text',
    nullable: true,
    comment: '조각을 만든 조문이나 별표의 자리(예: 제2조, 별표 1의2)',
  })
  sourcePath: string | null

  @Index('provision_chunk_words_idx', {type: 'gin'})
  @Column({
    type: 'text',
    array: true,
    comment:
      '단어 검색에 쓰는 낱말. 한글은 두 글자씩 겹쳐 자르고, 순위를 매기려고 나온 횟수만큼 담는다',
  })
  words: string[]

  @Column({
    comment:
      '벡터를 만든 임베딩 모델 이름. 모델이 다른 벡터끼리는 비교할 수 없어 검색할 때 이 값으로 거른다',
  })
  embeddingModel: string

  @Column('vector', {
    length: 1024,
    comment:
      'content를 임베딩한 벡터. 질문 벡터와의 코사인 거리로 순위를 매긴다',
  })
  embedding: number[]
}
