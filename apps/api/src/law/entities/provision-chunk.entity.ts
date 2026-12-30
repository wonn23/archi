import {Column, Entity, PrimaryGeneratedColumn, Unique} from 'typeorm'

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

  @Column()
  embeddingModel: string

  @Column('vector', {length: 1024})
  embedding: number[]
}
