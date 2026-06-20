import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Dashboard from '@/pages/Dashboard'
import Check from '@/pages/Check'
import Help from '@/pages/Help'

export default function App() {
  return (
    <Router>
      <div className="h-full max-w-md mx-auto bg-base">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/check" element={<Check />} />
          <Route path="/help" element={<Help />} />
        </Routes>
      </div>
    </Router>
  )
}
