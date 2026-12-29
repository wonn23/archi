/**
 * 이름을 준 자치법규의 시행 중·시행 예정 버전과 본문, 별표 파일을 법제처에서 받아 DB에 저장한다.
 * 이름이 같은 자치법규가 여럿이면 자치법규ID를 @ 뒤에 적는다.
 * 실행: pnpm --filter @archi/api collect:ordinances '김천시 건축 조례' '고성군 건축 조례@2028817'
 */
import {OrdinanceCollectorService} from '@/law/ordinance-collector.service'
import {runCollect, toCollectSummary} from './run-collect'

void runCollect('CollectOrdinances', async (app, name, id) =>
  toCollectSummary(await app.get(OrdinanceCollectorService).collect(name, id)),
)
