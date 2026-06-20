import { useNavigate } from 'react-router-dom'
import { useAppStore, type HandlingStatus } from '@/store/useAppStore'
import { useTempSimulator, useVoiceAlert } from '@/hooks/useTempSimulator'
import TemperatureDisplay from '@/components/TemperatureDisplay'
import StatusBar from '@/components/StatusBar'
import SafeZoneBar from '@/components/SafeZoneBar'
import TaskCard from '@/components/TaskCard'
import TempTrendChart from '@/components/TempTrendChart'
import {
  Shield, AlertTriangle, ChevronRight, Phone, Eye, Car, X,
  CheckCircle, MessageSquare, TrendingUp, History,
} from 'lucide-react'
import { useEffect, useState } from 'react'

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
  const dispatchReply = useAppStore((s) => s.dispatchReply)
  const incidentActive = useAppStore((s) => s.incidentActive)
  const tempRecovered = useAppStore((s) => s.tempRecovered)
  const isInSafeZone = useAppStore((s) => s.isInSafeZone)
  const closeIncident = useAppStore((s) => s.closeIncident)
  const incidentHistory = useAppStore((s) => s.incidentHistory)

  useTempSimulator()
  useVoiceAlert()

  const shouldAlert = tempStatus !== 'normal' || isRising
  const hasHandling = handlingStatus !== 'none'
  const handlingInfo = hasHandling ? handlingLabels[handlingStatus] : null
  const inSafe = isInSafeZone()
  const canCloseIncident = incidentActive && inSafe && checkCompleted

  const [showCloseConfirm, setShowCloseConfirm] = useState(false)
  const [showHistory, setShowHistory] = useState(false)

  useEffect(() => {
    if (alertTriggered && !checkCompleted && !hasHandling && !incidentActive) {
      const timer = setTimeout(() => navigate('/check'), 1800)
      return () => clearTimeout(timer)
    }
  }, [alertTriggered, navigate, checkCompleted, hasHandling, incidentActive])

  const handleCloseIncident = () => {
    closeIncident()
    setShowCloseConfirm(false)
  }

  return (
    <div className="h-full flex flex-col bg-base overflow-y-auto">
      <header className="flex items-center justify-between px-5 pt-5 pb-2">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-info" />
          <span className="text-lg font-bold text-white">冷卫士</span>
        </div>
        <div className="flex items-center gap-2">
          {incidentHistory.length > 0 && (
            <button onClick={() => setShowHistory(!showHistory)}
              className="p-1.5 rounded-lg hover:bg-white/5 transition-colors">
              <History className="w-4 h-4 text-white/30" />
            </button>
          )}
          <StatusBar />
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-start gap-1 px-4 pt-2">
        <TemperatureDisplay />
        <SafeZoneBar />
        <button onClick={() => navigate('/trend')} className="w-full text-left">
          <div className="flex items-center justify-between px-2 py-1">
            <span className="text-xs text-white/30">近30分钟温度趋势</span>
            <TrendingUp className="w-3.5 h-3.5 text-white/20" />
          </div>
          <TempTrendChart height={70} showLabels={false} />
        </button>
        <div className="w-full mt-2">
          <TaskCard />
        </div>
      </div>

      {showHistory && incidentHistory.length > 0 && (
        <div className="px-4 pb-2 animate-slide-up">
          <div className="rounded-2xl bg-surface border border-white/5 p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-white/60">历史异常</span>
              <button onClick={() => setShowHistory(false)} className="p-1 rounded hover:bg-white/5">
                <X className="w-3 h-3 text-white/30" />
              </button>
            </div>
            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {incidentHistory.slice(-5).reverse().map((inc) => (
                <div key={inc.id} className="flex items-center justify-between text-xs px-2 py-1.5 rounded-lg bg-white/5">
                  <div>
                    <span className="text-white/50">峰值 {inc.peakTemp.toFixed(1)}°C</span>
                    <span className="text-white/20 mx-1">·</span>
                    <span className="text-white/30">{Math.round((inc.endTime - inc.startTime) / 60000)}分钟</span>
                  </div>
                  <span className="text-white/20">
                    {new Date(inc.startTime).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {hasHandling && handlingInfo && (
        <div className="px-4 pb-2 animate-slide-up">
          <div className={`flex items-center justify-between p-3 rounded-2xl ${handlingInfo.bg}`}>
            <div className="flex items-center gap-2">
              <handlingInfo.icon className={`w-4 h-4 ${handlingInfo.color}`} />
              <span className={`text-sm font-bold ${handlingInfo.color}`}>{handlingInfo.label}</span>
            </div>
            {dispatchReply && (
              <div className="flex items-center gap-1">
                <MessageSquare className="w-3 h-3 text-warn/60" />
                <span className="text-xs text-warn/60 max-w-[120px] truncate">{dispatchReply}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {canCloseIncident && !showCloseConfirm && (
        <div className="px-4 pb-2 animate-slide-up">
          <button onClick={() => setShowCloseConfirm(true)}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-safe/15 border border-safe/20 text-safe font-bold text-sm hover:bg-safe/20 transition-colors">
            <CheckCircle className="w-4 h-4" />
            温度已恢复，结束本次异常
          </button>
        </div>
      )}

      {showCloseConfirm && (
        <div className="px-4 pb-2 animate-slide-up">
          <div className="rounded-2xl bg-safe/10 border border-safe/20 p-4">
            <p className="text-sm text-safe font-bold mb-1">确认结束异常？</p>
            <p className="text-xs text-white/40 mb-3">结束后将保留本次异常摘要，下次升温将重新提醒</p>
            <div className="flex gap-2">
              <button onClick={handleCloseIncident}
                className="flex-1 py-2.5 rounded-xl bg-safe text-base font-bold text-sm">
                确认结束
              </button>
              <button onClick={() => setShowCloseConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/5 text-white/50 text-sm">
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {shouldAlert && !hasHandling && incidentActive && !canCloseIncident && (
        <div className="px-4 pb-6 animate-slide-up">
          <button onClick={() => navigate('/check')}
            className={`w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-bold text-base transition-all duration-300 ${
              tempStatus === 'danger' ? 'bg-danger text-white animate-pulse-slow' : 'bg-warn text-base'
            }`}>
            <AlertTriangle className="w-5 h-5" />
            {tempStatus === 'danger' ? '温度超限，立即自查' : isRising ? '温度持续上升，尽快自查' : '温度偏高，立即自查'}
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {!incidentActive && tempStatus === 'normal' && !isRising && (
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
