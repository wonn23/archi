import LandReviewPage from '@/land/LandReviewPage'
import RegulationLimitRulesPage from '@/regulation-limits/RegulationLimitRulesPage'
import {Route, Routes} from 'react-router'

const App = () => {
  return (
    <Routes>
      <Route path='/' element={<LandReviewPage />} />
      <Route
        path='/regulation-limit-rules'
        element={<RegulationLimitRulesPage />}
      />
    </Routes>
  )
}

export default App
