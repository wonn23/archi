/**
 * 이름을 준 법령의 현행·시행예정 버전과 본문, 별표 파일을 법제처에서 받아 DB에 저장한다.
 * 이미 저장한 본문은 다시 받지 않는다.
 * 실행: pnpm --filter @archi/api collect:laws 건축법 '건축법 시행령'
 */
import {LawCollectorService} from '@/law/law-collector.service'
import {runCollect, toCollectSummary} from './run-collect'

void runCollect('CollectLaws', async (app, name) =>
  toCollectSummary(await app.get(LawCollectorService).collect(name)),
)
