import {Law} from '@/law/entities/laws.entity'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {Repository} from 'typeorm'

@Injectable()
export class LawService {
  constructor(
    @InjectRepository(Law)
    private readonly laws: Repository<Law>,
  ) {}

  async get() {
    this.laws.create()
  }
}
