import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { useTempSimulator, useVoiceAlert } from '@/hooks/useTempSimulator'
import TemperatureDisplay from '@/components/TemperatureDisplay'
import StatusBar from '@/components/StatusBar'
import SafeZoneBar from '@/components/SafeZoneBar'
import TaskCard from '@/components/TaskCard'
import TempTrendChart from '@/components/TempTrendChart'
import { Shield, AlertTriangle, ChevronRight, Phone, Eye, Car, X } from 'lucide-react'
import { useEffect } from 'react'
import type { HandlingStatus } from '@/store/useAppStore'

const handlingLabels: Record<Exclude<HandlingStatus, 'none'>, { label: string; icon: typeof Phone; color: string; bg: string }> = {
  contacted: { label: '已联系调度', icon: Phone, color: 'text-safe', bg: 'bg-safe/15' },
  parked: { label: '已停车检查', icon: Car, color: 'text-info', bg: 'bg-info/15' },
  observing: { label: '继续观察中', icon: Eye, color: 'text-warn', bg: 'bg-warn/15' },
}

export default function Dashboard() {
  const navigate = useNavigate()
  const tempStatus = useAppStore((s) => s.tempStatus)
  const isRising = useAppStore((s) => s.isRising)
  const alertTriggered = useAppStore((s) => s.alertTriggered)
  const checkCompleted = useAppStore((s) => s.checkCompleted)
  const handlingStatus = useAppStore((s) => s.handlingStatus)
  const resetIncident = useAppStore((s) => s.resetIncident)

  useTempSimulator()
  useVoiceAlert()

  const shouldAlert = tempStatus !== 'normal' || isRising
  const hasHandling = handlingStatus !== 'none'
  const handlingInfo = hasHandling ? handlingLabels[handlingStatus] : null

  useEffect(() => {
    if (alertTriggered && !checkCompleted && !hasHandling) {
      const timer = setTimeout(() => navigate('/check'), 1800)
      return () => clearTimeout(timer)
    }
  }, [alertTriggered, navigate, checkCompleted, hasHandling])

  return (
    <div className="h-full flex flex-col bg-base overflow-y-auto">
      <header className="flex items-center justify-between px-5 pt-5 pb-2">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-info" />
          <span className="text-lg font-bold text-white">冷卫士</span>
        </div>
        <StatusBar />
      </header>

      <div className="flex-1 flex flex-col items-center justify-start gap-1 px-4 pt-2">
        <TemperatureDisplay />
        <SafeZoneBar />
        <TempTrendChart height={80} />
        <div className="w-full mt-2">
          <TaskCard />
        </div>
      </div>

      {hasHandling && handlingInfo && (
        <div className="px-4 pb-2 animate-slide-up">
          <div className={`flex items-center justify-between p-3 rounded-2xl ${handlingInfo.bg}`}>
            <div className="flex items-center gap-2">
              <handlingInfo.icon className={`w-4 h-4 ${handlingInfo.color}`} />
              <span className={`text-sm font-bold ${handlingInfo.color}`}>{handlingInfo.label}</span>
            </div>
            <button onClick={resetIncident} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
              <X className="w-4 h-4 text-white/40" />
            </button>
          </div>
        </div>
      )}

      {shouldAlert && !hasHandling && (
        <div className="px-4 pb-6 animate-slide-up">
          <button onClick={() => navigate('/check')}
            className={`w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-bold text-base transition-all duration-300 ${
              tempStatus === 'danger'
                ? 'bg-danger text-white animate-pulse-slow'
                : 'bg-warn text-base'
            }`}>
            <AlertTriangle className="w-5 h-5" />
            {tempStatus === 'danger' ? '温度超限，立即自查' : isRising ? '温度持续上升，尽快自查' : '温度偏高，立即自查'}
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {tempStatus === 'normal' && !isRising && !hasHandling && (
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
