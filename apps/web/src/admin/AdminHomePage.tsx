import styles from './Admin.module.css'
import {RightOutlined} from '@ant-design/icons'
import type {LegalChangeRuleType, RuleSetSummary} from '@archi/types'
import type {UseQueryResult} from '@tanstack/react-query'
import {Button} from 'antd'
import {Link} from 'react-router'
import ArchiAlert from '@/components/ArchiAlert'
import LegalChangeMetrics from '@/legal-changes/components/LegalChangeMetrics'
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
import {useRuleSetsQuery} from '@/rule-sets/ruleSets.queries'
import {savedPosition} from '@/rule-sets/individualReview'
import {useReviewerStore} from './reviewer.store'
import {ADMIN_TOOLS, ruleSetDetailPath} from './adminRoutes'

const count = (value: number) => value.toLocaleString('ko-KR')

const reviewSummary = (ruleSets: RuleSetSummary[]): string => {
  const counts = ruleSets.flatMap(({reviewCounts}) =>
    reviewCounts ? [reviewCounts] : [],
  )
  if (counts.length) {
    const total = (status: keyof (typeof counts)[number]) =>
      count(counts.reduce((sum, item) => sum + item[status], 0))
    return `미검토 ${total('초안')}건 · 수정 필요 ${total('수정필요')}건 · 재검토 필요 ${total('재검토필요')}건 · 판단 보류 ${total('판단보류')}건`
  }
  const drafts = ruleSets.filter(({status}) => status === '초안')
  const checked = ruleSets.filter(({status}) => status === '확인')
  return `초안 묶음 ${count(drafts.length)}개 · 확인 ${count(checked.length)}개`
}

/** 규칙이 많은 목록은 운영 홈에서 받지 않고 묶음 목록으로 확인 현황만 보여 준다. */
const ruleSummary =
  (type: LegalChangeRuleType) => (ruleSets: RuleSetSummary[]) =>
    reviewSummary(ruleSets.filter((ruleSet) => ruleSet.type === type))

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
    <li className='separated flex items-center gap-2'>
      <Link
        to={to}
        className={`${styles.adminTask} grid min-h-14 min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-3 min-[601px]:grid-cols-[minmax(150px,32%)_1fr_auto]`}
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
        <Button
          aria-label={`${label} 다시 조회`}
          loading={isFetching}
          onClick={() => void refetch()}
        >
          다시 조회
        </Button>
      )}
    </li>
  )
}

const AdminHomePage = () => {
  const changes = useLegalChangesQuery()
  const parking = useParkingRequirementRulesQuery()
  const building = useBuildingOrdinanceClausesQuery()
  const limits = useRegulationLimitRulesQuery()
  const ruleSets = useRuleSetsQuery()
  const reviewer = useReviewerStore(({name}) => name.trim())
  const last = savedPosition(reviewer)
  const resume = ruleSets.data?.find(({id}) => id === last)
  const tasks = [changes, ruleSets, parking, building, limits]
  const failures = tasks.filter(({isError}) => isError).length
  const data = changes.isError ? undefined : changes.data
  const warnings = data ? legalCheckWarnings(data, changes.dataUpdatedAt) : []
  const checkedAt = data?.lastFinishedAt
  return (
    <>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h1 className='address-title strong m-0'>운영 홈</h1>
        {!changes.isError && (
          <span className='secondary'>
            {checkedAt
              ? `마지막 확인 ${toSeoulDateTime(checkedAt)}`
              : data
                ? '마지막 확인 없음'
                : '확인 이력 조회 중'}
          </span>
        )}
      </div>
      {failures > 0 && (
        <ArchiAlert
          type='error'
          title={
            failures === tasks.length
              ? '전체 업무 현황을 불러오지 못했습니다'
              : `업무 ${tasks.length}개 중 ${failures}개를 불러오지 못했습니다`
          }
          description='검증 대기 목록에서 실패한 항목을 다시 조회하세요.'
        />
      )}
      <LegalChangeMetrics
        data={data}
        busy={changes.isFetching}
        className='surface p-3 min-[841px]:p-4 min-[1021px]:p-6'
      />
      {warnings.length > 0 && (
        <ArchiAlert
          type='warning'
          title='법령 개정 확인 필요'
          description={warnings}
          action={
            <Link to={ADMIN_TOOLS.changes.to} className='accent'>
              법령 개정 이력 보기
            </Link>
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
        {resume && (
          <Link
            className='accent inline-flex min-h-11 items-center'
            to={ruleSetDetailPath(resume.id)}
          >
            {reviewer} · {resume.jurisdiction} 규칙 검수 이어보기
          </Link>
        )}
        <ul className={`${styles.adminTasks} mt-4 mb-0 list-none p-0`}>
          <Task
            tool={ADMIN_TOOLS.changes}
            query={changes}
            summary={({changes, lastCheck, reviewRuleCount}) => {
              if (!lastCheck && !changes.length) return '확인 이력 없음'
              const reviews = changes.filter(needsRuleReview)
              return `재확인할 개정 ${count(reviews.length)}건 · 규칙 묶음 ${count(reviewRuleCount)}개`
            }}
          />
          <Task
            tool={ADMIN_TOOLS.ruleSets}
            query={ruleSets}
            summary={reviewSummary}
          />
        </ul>
        <h2 className='section-title strong mt-6 mb-0'>규칙 조회</h2>
        <ul className={`${styles.adminTasks} mt-4 mb-0 list-none p-0`}>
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
          <Task
            tool={ADMIN_TOOLS.setback}
            query={ruleSets}
            summary={ruleSummary('대지안의공지')}
          />
          <Task
            tool={ADMIN_TOOLS.openSpace}
            query={ruleSets}
            summary={ruleSummary('공개공지')}
          />
          <Task
            tool={ADMIN_TOOLS.buildingUse}
            query={ruleSets}
            summary={ruleSummary('건물용도')}
          />
        </ul>
      </section>
    </>
  )
}
export default AdminHomePage
