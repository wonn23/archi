import {type CanActivate, Injectable} from '@nestjs/common'
import {DataSource} from 'typeorm'
import {LegalSchemaNotReadyError} from '@/common/errors/database.error'

/** 옛 스키마에 연결된 때만 요청을 받는다. 새 DB에서는 나머지 기능을 막지 않고 이 기능만 503으로 알린다. */
@Injectable()
export class LegalSchemaGuard implements CanActivate {
  constructor(private readonly db: DataSource) {}

  canActivate(): boolean {
    LegalSchemaNotReadyError.assert(this.db.isInitialized)
    return true
  }
}
