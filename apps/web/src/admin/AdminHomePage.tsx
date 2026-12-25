import {RightOutlined} from '@ant-design/icons'
import type {LegalChanges} from '@archi/types'
import type {UseQueryResult} from '@tanstack/react-query'
import {Alert, Button} from 'antd'
import {Link} from 'react-router'
import {
  legalCheckWarnings,
  needsRuleReview,
  toSeoulDateTime,
} from '@/legal-changes/legalCheckStatus'
import {useLegalChangesQuery} from '@/legal-changes/legalChanges.queries'
import {useParkingRequirementRulesQuery} from '@/parking-requirements/parkingRequirement.queries'
import {
  useBuildingOrdinanceClausesQuery,
  useRegulationLimitRulesQuery,
} from '@/regulation-limits/regulationLimits.queries'
import {ADMIN_TOOLS} from './adminRoutes'

const count = (value: number) => value.toLocaleString('ko-KR')

const metrics = (data?: LegalChanges) => {
  const checked = data?.lastCheck?.checkedCount
  // 확인 전 빈 목록은 개정이 없다는 의미가 아니다.
  const history = data && (data.lastCheck !== null || data.changes.length > 0)
  return [
    ['확인한 법령·조례', checked == null ? '—' : `${count(checked)}개`],
    ['개정 문서', history ? `${count(data.changes.length)}건` : '—'],
    ['재확인 규칙', history ? `${count(data.reviewRuleCount)}개` : '—'],
  ]
}

interface TaskProps<T> {
  tool: {to: string; label: string}
  query: UseQueryResult<T>
  summary: (data: T) => string
}

/** 한 자료를 가져오지 못해도 다른 업무와 상세 화면으로 이동할 수 있다. */
const Task = <T,>({tool, query, summary}: TaskProps<T>) => {
  const {to, label} = tool
  const {data, isError, isFetching, isPaused, refetch} = query
  return (
    <li className='separated'>
      <Link
        to={to}
        className='admin-task grid min-h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-3 min-[601px]:grid-cols-[minmax(150px,32%)_1fr_auto]'
      >
        <span className='strong'>{label}</span>
        <span className='secondary' aria-live='polite'>
          {isError ? (
            <span className='danger'>조회 실패</span>
          ) : data !== undefined ? (
            summary(data)
          ) : isPaused ? (
            '연결 대기'
          ) : (
            '조회 중'
          )}
        </span>
        <RightOutlined
          aria-hidden='true'
          className='accent max-[601px]:col-start-2 max-[601px]:row-start-1 max-[601px]:row-span-2'
        />
      </Link>
      {isError && (
        <Alert
          className='mb-3'
          type='error'
          showIcon
          title={`${label} 현황을 불러오지 못했습니다.`}
          description={
            <Button
              aria-label={`${label} 다시 조회`}
              loading={isFetching}
              onClick={() => void refetch()}
            >
              다시 조회
            </Button>
          }
        />
      )}
    </li>
  )
}

const AdminHomePage = () => {
  const changes = useLegalChangesQuery()
  const parking = useParkingRequirementRulesQuery()
  const building = useBuildingOrdinanceClausesQuery()
  const limits = useRegulationLimitRulesQuery()
  const data = changes.isError ? undefined : changes.data
  const warnings = data ? legalCheckWarnings(data, changes.dataUpdatedAt) : []
  const checkedAt = data?.lastFinishedAt
  return (
    <>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h1 className='address-title strong m-0'>운영 홈</h1>
        <span className='secondary'>
          {checkedAt
            ? `마지막 확인 ${toSeoulDateTime(checkedAt)}`
            : data
              ? '마지막 확인 없음'
              : changes.isError
                ? '법령 개정 조회 실패'
                : '확인 이력 조회 중'}
        </span>
      </div>
      <dl
        aria-label='법령 개정 현황'
        aria-busy={changes.isFetching}
        className='surface admin-metrics m-0 grid grid-cols-3 px-3 py-5 min-[841px]:p-4 min-[1021px]:p-6'
      >
        {metrics(data).map(([label, value]) => (
          <div
            key={label}
            className='flex min-w-0 flex-col justify-between gap-2 px-2 min-[601px]:px-5'
          >
            <dt className='secondary'>{label}</dt>
            <dd className='metric-value m-0'>{value}</dd>
          </div>
        ))}
      </dl>
      {warnings.length > 0 && (
        <Alert
          type='warning'
          showIcon
          title='법령 개정 확인 필요'
          description={
            <div className='flex flex-col gap-1'>
              {warnings.map((warning) => (
                <span key={warning}>{warning}</span>
              ))}
              <Link to={ADMIN_TOOLS.changes.to} className='accent'>
                법령 개정 이력 보기
              </Link>
            </div>
          }
        />
      )}
      <section
        className='surface min-w-0 p-3 min-[841px]:p-4 min-[1021px]:p-6'
        aria-labelledby='admin-tasks'
      >
        <h2 id='admin-tasks' className='section-title strong m-0'>
          검증 대기
        </h2>
        <ul className='admin-tasks mt-4 mb-0 list-none p-0'>
          <Task
            tool={ADMIN_TOOLS.changes}
            query={changes}
            summary={({changes, lastCheck, reviewRuleCount}) => {
              if (!lastCheck && !changes.length) return '확인 이력 없음'
              const reviews = changes.filter(needsRuleReview)
              return `재확인할 개정 ${count(reviews.length)}건 · 규칙 ${count(reviewRuleCount)}개`
            }}
          />
          <Task
            tool={ADMIN_TOOLS.parking}
            query={parking}
            summary={({uncollected}) =>
              `미수집 지역 ${count(uncollected.length)}곳`
            }
          />
          <Task
            tool={ADMIN_TOOLS.building}
            query={building}
            summary={(clauses) => {
              const drafts = clauses.filter(
                ({verificationStatus}) => verificationStatus === '초안',
              )
              const compared = clauses.filter(
                ({verificationStatus}) => verificationStatus === '원문대조',
              )
              return `초안 ${count(drafts.length)}건 · 원문 대조 ${count(compared.length)}건`
            }}
          />
          <Task
            tool={ADMIN_TOOLS.limits}
            query={limits}
            summary={(rules) => {
              const withProvisos = rules.filter(
                ({provisos}) => provisos.length > 0,
              )
              return `단서가 있는 규칙 ${count(withProvisos.length)}건`
            }}
          />
        </ul>
      </section>
    </>
  )
}
export default AdminHomePage
