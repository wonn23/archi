import type {LegalRuleStatus} from '@archi/types'
import ArchiAlert from '@/components/ArchiAlert'
import {formatArticle} from '@/regulation-limits/lawLink'

const RuleStatusPanel = ({
  status,
  eventDate,
}: {
  status: LegalRuleStatus
  eventDate?: string | null
}) => {
  const {
    candidates,
    changes,
    checkedAt,
    catalog,
    generationId,
    reasons,
    nextCheck,
  } = status
  return (
    <section aria-label='규칙 검수 현황' className='grid min-w-0 gap-3'>
      <ArchiAlert
        type='warning'
        title='건폐율·용적률 비교 보류'
        description={reasons}
      />
      <div className='surface grid min-w-0 gap-2 p-3'>
        <div className='strong'>다음 확인</div>
        <div>{nextCheck}</div>
        <div className='secondary'>
          신청일 {eventDate || '미확인'} · 부칙과 경과조치를 확인하기 전에는
          적용 판본을 확정할 수 없습니다.
        </div>
        <div className='caption secondary'>
          {catalog} · 세대 {generationId ?? '미확인'} · 확인 시각 {checkedAt}
        </div>
      </div>
      <div className='surface min-w-0 p-3'>
        <h3 className='strong m-0'>검수 대기 근거 · {candidates.length}건</h3>
        <p className='secondary my-2'>
          {candidates.length
            ? '조문 위치와 원문 지문만 확인했습니다. 별표 파일과 예외 조건은 별도 확인이 필요합니다.'
            : '검수할 근거를 확인하지 못했습니다. 관할과 용도지역, 기준일을 확인하세요.'}
        </p>
        {candidates.map(
          ({
            sourceId,
            ruleId,
            revision,
            zone,
            metric,
            engine,
            condition,
            grounds,
          }) => (
            <details key={ruleId} className='separated'>
              <summary className='strong cursor-pointer py-3'>
                {metric} · {zone} · 근거 {grounds.length}건
              </summary>
              <div className='secondary'>
                기존 R{sourceId} · 규칙 {ruleId} · 버전 {revision} · 엔진{' '}
                {engine}
              </div>
              <p>조건 · {condition || '행별 단서와 예외 확인 필요'}</p>
              {grounds.map(
                ({role, title, path, serial, effective, digest}, i) => (
                  <div className='separated grid gap-1 py-3' key={i}>
                    <span className='strong accent'>{role}</span>
                    <div>
                      {title} {formatArticle(path)}
                    </div>
                    <div className='secondary'>
                      판본 {serial} · 시행 {effective ?? '미확인'}
                    </div>
                    <details className='caption secondary'>
                      <summary className='cursor-pointer py-2'>
                        원문 지문
                      </summary>
                      {digest}
                    </details>
                  </div>
                ),
              )}
            </details>
          ),
        )}
      </div>
      <div className='surface min-w-0 p-3'>
        <h3 className='strong m-0'>개정 전후 · {changes.length}건</h3>
        {!changes.length && (
          <p className='secondary mb-0'>
            확인된 변경 자료가 없습니다. 개정 여부는 직접 확인하세요.
          </p>
        )}
        {changes.map(
          ({
            changeKey,
            title,
            scope,
            phase,
            previousSerial,
            serial,
            effective,
            epoch,
          }) => (
            <div className='separated mt-2 grid gap-1 pt-3' key={changeKey}>
              <div className='strong'>
                {title} · {phase === '시점미정' ? '시점 미정' : phase}
              </div>
              <div>
                개정 전 {previousSerial} → 개정 후 {serial}
              </div>
              <div className='secondary'>
                {phase === '시행예정' ? '시행 예정일' : '시행일'} {effective} ·
                범위 {scope}
              </div>
              <div className='caption secondary'>
                {changeKey} · 변경 차수 {epoch}
              </div>
            </div>
          ),
        )}
      </div>
    </section>
  )
}
export default RuleStatusPanel
