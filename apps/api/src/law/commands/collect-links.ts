/**
 * 저장한 법령의 위임·인용과 자치법규 연계를 법제처에서 받아 DB에 저장한다.
 * 의존하는 쪽의 글에 붙으므로 하위 법령·행정규칙·자치법규를 먼저 저장한다.
 * 실행: pnpm --filter @archi/api collect:links 건축법 '건축법 시행령'
 */
import {LawLinkCollectorService} from '@/law/law-link-collector.service'
import {runCollect} from './run-collect'

void runCollect('CollectLinks', async (app, name) => {
  const {foundCount, savedCount, unlinked} = await app
    .get(LawLinkCollectorService)
    .collect(name)
  const summary = `연결 ${foundCount}개, 새로 저장한 연결 ${savedCount}개`
  return unlinked.length > 0
    ? `${summary}, 잇지 못한 것 ${unlinked.length}개\n  ${unlinked.join('\n  ')}`
    : summary
})
