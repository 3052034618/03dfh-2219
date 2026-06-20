import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { useTempSimulator, useVoiceAlert } from '@/hooks/useTempSimulator'
import TemperatureDisplay from '@/components/TemperatureDisplay'
import StatusBar from '@/components/StatusBar'
import SafeZoneBar from '@/components/SafeZoneBar'
import TaskCard from '@/components/TaskCard'
import { Shield, AlertTriangle, ChevronRight } from 'lucide-react'
import { useEffect } from 'react'

export default function Dashboard() {
  const navigate = useNavigate()
  const tempStatus = useAppStore((s) => s.tempStatus)
  const isRising = useAppStore((s) => s.isRising)
  const alertTriggered = useAppStore((s) => s.alertTriggered)
  const checkCompleted = useAppStore((s) => s.checkCompleted)

  useTempSimulator()
  useVoiceAlert()

  const shouldAlert = tempStatus !== 'normal' || isRising

  useEffect(() => {
    if (alertTriggered && !checkCompleted) {
      const timer = setTimeout(() => {
        navigate('/check')
      }, 1800)
      return () => clearTimeout(timer)
    }
  }, [alertTriggered, navigate, checkCompleted])

  return (
    <div className="h-full flex flex-col bg-base overflow-y-auto">
      <header className="flex items-center justify-between px-5 pt-5 pb-2">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-info" />
          <span className="text-lg font-bold text-white">冷卫士</span>
        </div>
        <StatusBar />
      </header>

      <div className="flex-1 flex flex-col items-center justify-start gap-2 px-4 pt-2">
        <TemperatureDisplay />
        <SafeZoneBar />
        <div className="w-full mt-3">
          <TaskCard />
        </div>
      </div>

      {shouldAlert && (
        <div className="px-4 pb-6 animate-slide-up">
          <button
            onClick={() => navigate('/check')}
            className={`
              w-full flex items-center justify-center gap-3 py-4 rounded-2xl
              font-bold text-base transition-all duration-300
              ${tempStatus === 'danger'
                ? 'bg-danger text-white animate-pulse-slow'
                : isRising
                  ? 'bg-warn text-base'
                  : 'bg-warn text-base'
              }
            `}
          >
            <AlertTriangle className="w-5 h-5" />
            {tempStatus === 'danger' ? '温度超限，立即自查' : isRising ? '温度持续上升，尽快自查' : '温度偏高，立即自查'}
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {tempStatus === 'normal' && (
        <div className="px-4 pb-6">
          <div className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-safe/10 text-safe text-sm font-medium">
            <Shield className="w-4 h-4" />
            温度正常，持续监控中
          </div>
        </div>
      )}
    </div>
  )
}
