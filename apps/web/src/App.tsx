import {features} from '@/lib/features'
import {Navigate, Route, Routes, useLocation} from 'react-router'
import AdminHomePage from '@/admin/AdminHomePage'
import AdminLayout from '@/admin/AdminLayout'
import {ADMIN_HOME, ADMIN_TOOLS} from '@/admin/adminRoutes'
import NotFoundPage from '@/components/NotFoundPage'
import HomePage from '@/home/HomePage'
import LandReviewPage from '@/land/LandReviewPage'
import BuildingOrdinanceClausesPage from '@/regulation-limits/BuildingOrdinanceClausesPage'
import RegulationLimitRulesPage from '@/regulation-limits/RegulationLimitRulesPage'
import ParkingRequirementRulesPage from '@/parking-requirements/ParkingRequirementRulesPage'
import LegalChangesPage from '@/legal-changes/LegalChangesPage'
import RuleListPage from '@/rule-list/RuleListPage'
import RuleSetDetailPage from '@/rule-sets/RuleSetDetailPage'
import RuleSetsPage from '@/rule-sets/RuleSetsPage'
import LegalSearchPage from '@/legal-search/LegalSearchPage'

/** 기존 북마크와 알림에 담긴 검색 조건과 위치를 보존한다. */
const LegacyAdminRedirect = ({to}: {to: string}) => {
  const {search, hash} = useLocation()
  return <Navigate replace to={{pathname: to, search, hash}} />
}

// 운영 화면을 /admin으로 옮기기 전의 주소가 있던 화면만 넘긴다
const LEGACY_TOOLS = [
  ADMIN_TOOLS.limits,
  ADMIN_TOOLS.building,
  ADMIN_TOOLS.parking,
  ADMIN_TOOLS.changes,
]

const App = () => (
  <Routes>
    <Route path='/' element={<HomePage />} />
    <Route path='/land-review' element={<LandReviewPage />} />
    <Route
      path='/legal-search'
      element={
        features.legalSearch ? <LegalSearchPage /> : <Navigate to='/' replace />
      }
    />
    <Route path={ADMIN_HOME} element={<AdminLayout />}>
      <Route index element={<AdminHomePage />} />
      <Route
        path={ADMIN_TOOLS.limits.path}
        element={<RegulationLimitRulesPage />}
      />
      <Route
        path={ADMIN_TOOLS.building.path}
        element={<BuildingOrdinanceClausesPage />}
      />
      <Route
        path={ADMIN_TOOLS.parking.path}
        element={<ParkingRequirementRulesPage />}
      />
      <Route
        path={ADMIN_TOOLS.setback.path}
        element={<RuleListPage key='setback' kind='setback' />}
      />
      <Route
        path={ADMIN_TOOLS.openSpace.path}
        element={<RuleListPage key='openSpace' kind='openSpace' />}
      />
      <Route
        path={ADMIN_TOOLS.buildingUse.path}
        element={<RuleListPage key='buildingUse' kind='buildingUse' />}
      />
      <Route path={ADMIN_TOOLS.ruleSets.path} element={<RuleSetsPage />} />
      <Route
        path={`${ADMIN_TOOLS.ruleSets.path}/:id`}
        element={<RuleSetDetailPage />}
      />
      <Route
        path={`${ADMIN_TOOLS.changes.path}/:id`}
        element={<LegalChangesPage />}
      />
      <Route path={ADMIN_TOOLS.changes.path} element={<LegalChangesPage />} />
      <Route path='*' element={<Navigate replace to={ADMIN_HOME} />} />
    </Route>
    {LEGACY_TOOLS.map(({path, to}) => (
      <Route key={path} path={path} element={<LegacyAdminRedirect to={to} />} />
    ))}
    <Route path='*' element={<NotFoundPage />} />
  </Routes>
)

export default App
