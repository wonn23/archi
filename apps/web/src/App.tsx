import LandReviewPage from '@/land/LandReviewPage'
import BuildingOrdinanceClausesPage from '@/regulation-limits/BuildingOrdinanceClausesPage'
import RegulationLimitRulesPage from '@/regulation-limits/RegulationLimitRulesPage'
import ParkingRequirementRulesPage from '@/parking-requirements/ParkingRequirementRulesPage'
import {Route, Routes} from 'react-router'

const App = () => {
  return (
    <Routes>
      <Route path='/' element={<LandReviewPage />} />
      <Route
        path='/regulation-limit-rules'
        element={<RegulationLimitRulesPage />}
      />
      <Route
        path='/building-ordinance-clauses'
        element={<BuildingOrdinanceClausesPage />}
      />
      <Route
        path='/parking-requirement-rules'
        element={<ParkingRequirementRulesPage />}
      />
    </Routes>
  )
}

export default App
