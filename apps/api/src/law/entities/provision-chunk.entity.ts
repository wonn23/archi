import {Column, Entity, Index, PrimaryGeneratedColumn, Unique} from 'typeorm'

@Entity()
@Unique('provision_chunk_uq', ['textId', 'embeddingModel', 'seq'])
export class ProvisionChunk {
  @PrimaryGeneratedColumn({type: 'bigint'})
  id: string

  @Column({type: 'bigint'})
  textId: string

  @Column({type: 'int'})
  seq: number

  @Column({type: 'text'})
  content: string

  @Column({type: 'text', nullable: true})
  sourcePath: string | null

  @Index('provision_chunk_words_idx', {type: 'gin'})
  @Column({
    type: 'text',
    array: true,
    comment:
      '단어 검색에 쓰는 낱말. 한글은 두 글자씩 겹쳐 자르고, 순위를 매기려고 나온 횟수만큼 담는다',
  })
  words: string[]

  @Column()
  embeddingModel: string

  @Column('vector', {length: 1024})
  embedding: number[]
}
