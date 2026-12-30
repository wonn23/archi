import {Column, Entity, PrimaryGeneratedColumn} from 'typeorm'

@Entity()
export class Chat {
  @PrimaryGeneratedColumn()
  id: number

  @Column('vector', {length: 1024})
  embedding: number[] | Buffer
}
