import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Dashboard from '@/pages/Dashboard'
import Check from '@/pages/Check'
import Help from '@/pages/Help'
import TrendDetail from '@/pages/TrendDetail'
import IncidentReview from '@/pages/IncidentReview'

export default function App() {
  return (
    <Router>
      <div className="h-full max-w-md mx-auto bg-base">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/check" element={<Check />} />
          <Route path="/help" element={<Help />} />
          <Route path="/trend" element={<TrendDetail />} />
          <Route path="/history/:id" element={<IncidentReview />} />
        </Routes>
      </div>
    </Router>
  )
}
