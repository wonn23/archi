import {
  type ArgumentMetadata,
  Logger,
  Module,
  type OnModuleDestroy,
  ValidationPipe,
} from '@nestjs/common'
import {DataSource} from 'typeorm'
import {
  CurrentController,
  RuleStatusController,
  ScopeDto,
  historyValidation,
} from '@/legal/history/current.controller'
import {HistoryController, StartDto} from '@/legal/history/history.controller'
import {ReviewDto} from '@/legal/review/review.controller'
import {RuleStatusService} from '@/legal/rules/status.service'
import {DirectSearchDto} from '@/legal/search/search.controller'
import {SearchService} from '@/legal/search/search.service'
import {LegalSchemaGuard} from './legal-schema.guard'
import {legalOptions} from './settings'

class LegalDataSource extends DataSource implements OnModuleDestroy {
  async onModuleDestroy() {
    if (this.isInitialized) await this.destroy()
  }
}

const openLegal = async () => {
  const db = new LegalDataSource(legalOptions())
  // 접속 오류 원문에는 접속 정보가 들어갈 수 있어 남기지 않는다.
  const isReady = await db
    .initialize()
    .then(() =>
      db.query<{ok: boolean}[]>(
        `SELECT to_regprocedure('stage.save_links_v4()') IS NOT NULL
          AND has_function_privilege('stage.store_history(uuid,integer,jsonb)','EXECUTE')
          AND has_table_privilege('search.search_doc','SELECT')
          AND has_table_privilege('ledger.review','SELECT,INSERT') ok`,
      ),
    )
    .then(([guard]) => guard.ok)
    .catch(() => false)
  if (!isReady) {
    await db.onModuleDestroy()
    new Logger('IntegratedModule').warn(
      '옛 법규 스키마를 읽지 못해 법규 검색·검토·기록·규칙 상태를 503으로 응답합니다',
    )
  }
  return db
}

// 이 모듈 안에서만 법규 연결을 사용한다. 기본 연결이나 기존 저장소로 내보내지 않는다.
@Module({
  controllers: [CurrentController, RuleStatusController, HistoryController],
  providers: [
    {provide: DataSource, useFactory: openLegal},
    LegalSchemaGuard,
    SearchService,
    RuleStatusService,
  ],
})
export class IntegratedModule {}

export const integratedValidation = () => {
  const standard = new ValidationPipe({transform: true, whitelist: true})
  const strict = historyValidation()
  return {
    transform: (value: unknown, metadata: ArgumentMetadata) => {
      const {metatype} = metadata
      const pipe =
        metatype &&
        [ScopeDto, ReviewDto, StartDto, DirectSearchDto].some(
          (type) => type === metatype,
        )
          ? strict
          : standard
      return pipe.transform(value, metadata)
    },
  }
}
