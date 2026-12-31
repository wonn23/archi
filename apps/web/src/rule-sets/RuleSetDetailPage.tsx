import type {RuleSetDetail} from '@archi/types'
import {ArrowLeftOutlined} from '@ant-design/icons'
import {Button} from 'antd'
import {useLayoutEffect, useRef} from 'react'
import {
  Navigate,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router'
import AdminListState from '@/admin/AdminListState'
import {ADMIN_TOOLS} from '@/admin/adminRoutes'
import RuleSetBundleReview from './components/RuleSetBundleReview'
import RuleSetReview from './components/RuleSetReview'
import {useRelatedRuleSets, useRuleSetQuery} from './ruleSets.queries'

const BundleSource = ({
  ruleSet,
  source,
}: {
  ruleSet: RuleSetDetail
  source: string
}) => {
  const {sets, loading, incomplete} = useRelatedRuleSets(ruleSet, source)
  return (
    <div className='flex flex-col gap-5'>
      <h2 className='section-title strong m-0'>{source}</h2>
      {loading && <span role='status'>관련 규칙 조회 중</span>}
      {incomplete && (
        <span role='alert'>관련 규칙 일부를 조회하지 못했습니다.</span>
      )}
      {sets.map((set) => {
        const {id, rules, ruleCount, basis, sourceTitles} = set
        const scoped = rules.filter((row) => row.sourceTitle === source)
        const shared = sourceTitles.length > 1
        if (!shared) return <RuleSetBundleReview key={id} ruleSet={set} />
        if (!scoped.length) return null
        const partial = scoped.length !== ruleCount
        return (
          <RuleSetBundleReview
            key={id}
            partial={partial}
            ruleSet={{
              ...set,
              rules: scoped,
              ruleCount: scoped.length,
              basis: basis.filter((item) => item.sourceTitle === source),
            }}
          />
        )
      })}
    </div>
  )
}

const Detail = ({id}: {id: string}) => {
  const query = useRuleSetQuery(id)
  const [params] = useSearchParams()
  const source = params.get('source') || undefined
  const {state} = useLocation()
  const navigate = useNavigate()
  const heading = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    heading.current?.focus({preventScroll: true})
  }, [])
  const back = () => {
    if (state?.fromRuleList) void navigate(-1)
    else void navigate(ADMIN_TOOLS.ruleSets.to, {replace: true})
  }
  return (
    <>
      <div className='flex items-center justify-between gap-2 flex-wrap'>
        <h1 className='address-title strong m-0' tabIndex={-1} ref={heading}>
          원문 대조
        </h1>
        <Button
          data-review-back=''
          icon={<ArrowLeftOutlined aria-hidden='true' />}
          className='min-h-11'
          onClick={back}
        >
          규칙 목록으로
        </Button>
      </div>
      <section className='surface min-w-0 p-3 min-[841px]:p-4 min-[1021px]:p-6'>
        <AdminListState itemName='규칙' query={query} title='규칙 묶음'>
          {(ruleSet) =>
            // 개별 검수가 꺼진 서버는 reviewCounts를 보내지 않는다
            ruleSet.reviewCounts ? (
              <RuleSetReview key={source} ruleSet={ruleSet} source={source} />
            ) : source ? (
              <BundleSource ruleSet={ruleSet} source={source} />
            ) : (
              <RuleSetBundleReview ruleSet={ruleSet} />
            )
          }
        </AdminListState>
      </section>
    </>
  )
}
const RuleSetDetailPage = () => {
  const {id} = useParams()
  if (!id || !/^\d+$/.test(id))
    return <Navigate replace to={ADMIN_TOOLS.ruleSets.to} />
  return <Detail key={id} id={id} />
}
export default RuleSetDetailPage
