/**
 * 이름을 준 행정규칙의 시행 중·시행 예정 버전과 본문, 별표 파일을 법제처에서 받아 DB에 저장한다.
 * 이름이 같은 행정규칙이 여럿이면 행정규칙ID를 @ 뒤에 적는다.
 * 실행: pnpm --filter @archi/api collect:admin-rules 조경기준
 */
import {AdministrativeRuleCollectorService} from '@/law/administrative-rule-collector.service'
import {runCollect, toCollectSummary} from './run-collect'

void runCollect('CollectAdminRules', async (app, name, id) =>
  toCollectSummary(
    await app.get(AdministrativeRuleCollectorService).collect(name, id),
  ),
)
