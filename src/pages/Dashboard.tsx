import { useNavigate } from 'react-router-dom'
import { useAppStore, type HandlingStatus, type EndReason } from '@/store/useAppStore'
import { useTempSimulator, useVoiceAlert } from '@/hooks/useTempSimulator'
import TemperatureDisplay from '@/components/TemperatureDisplay'
import StatusBar from '@/components/StatusBar'
import SafeZoneBar from '@/components/SafeZoneBar'
import TaskCard from '@/components/TaskCard'
import TempTrendChart from '@/components/TempTrendChart'
import {
  Shield, AlertTriangle, ChevronRight, Phone, Eye, Car, X,
  CheckCircle, MessageSquare, TrendingUp, History, FileText,
} from 'lucide-react'
import { useEffect, useState } from 'react'

const handlingLabels: Record<Exclude<HandlingStatus, 'none'>, { label: string; icon: typeof Phone; color: string; bg: string }> = {
  contacted: { label: '已联系调度', icon: Phone, color: 'text-safe', bg: 'bg-safe/15' },
  parked: { label: '已停车检查', icon: Car, color: 'text-info', bg: 'bg-info/15' },
  observing: { label: '继续观察中', icon: Eye, color: 'text-warn', bg: 'bg-warn/15' },
}

const endReasonOptions: { value: EndReason; label: string }[] = [
  { value: 'recovered', label: '温度自动恢复' },
  { value: 'dispatched', label: '调度确认结束' },
  { value: 'manual', label: '司机手动结束' },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const tempStatus = useAppStore((s) => s.tempStatus)
  const isRising = useAppStore((s) => s.isRising)
  const alertTriggered = useAppStore((s) => s.alertTriggered)
  const checkCompleted = useAppStore((s) => s.checkCompleted)
  const handlingStatus = useAppStore((s) => s.handlingStatus)
  const dispatchReply = useAppStore((s) => s.dispatchReply)
  const incidentActive = useAppStore((s) => s.incidentActive)
  const isInSafeZone = useAppStore((s) => s.isInSafeZone)
  const closeIncident = useAppStore((s) => s.closeIncident)
  const cancelPendingClose = useAppStore((s) => s.cancelPendingClose)
  const pendingClose = useAppStore((s) => s.pendingClose)
  const incidentHistory = useAppStore((s) => s.incidentHistory)

  useTempSimulator()
  useVoiceAlert()

  const shouldAlert = (tempStatus !== 'normal' || isRising) && incidentActive
  const hasHandling = handlingStatus !== 'none'
  const handlingInfo = hasHandling ? handlingLabels[handlingStatus] : null
  const inSafe = isInSafeZone()
  const showCloseEntry = incidentActive && inSafe && checkCompleted

  const [showCloseConfirm, setShowCloseConfirm] = useState(false)
  const [closeReason, setCloseReason] = useState<EndReason>('recovered')
  const [closeNote, setCloseNote] = useState('')
  const [showHistory, setShowHistory] = useState(false)

  useEffect(() => {
    if (pendingClose) {
      setShowCloseConfirm(true)
    }
  }, [pendingClose])

  useEffect(() => {
    if (alertTriggered && !checkCompleted && !hasHandling) {
      const timer = setTimeout(() => navigate('/check'), 1800)
      return () => clearTimeout(timer)
    }
  }, [alertTriggered, navigate, checkCompleted, hasHandling])

  const handleCloseIncident = () => {
    closeIncident(closeReason, closeNote.trim())
    setShowCloseConfirm(false)
    setCloseReason('recovered')
    setCloseNote('')
  }

  const handleCancelClose = () => {
    setShowCloseConfirm(false)
    cancelPendingClose()
  }

  const fmtTime = (ts: number) =>
    new Date(ts).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })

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
              className={`p-1.5 rounded-lg transition-colors ${showHistory ? 'bg-white/10' : 'hover:bg-white/5'}`}>
              <History className={`w-4 h-4 ${showHistory ? 'text-info' : 'text-white/30'}`} />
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
            <span className="text-xs text-white/30">
              {incidentActive ? '本次异常温度趋势' : '近30分钟温度趋势'}
            </span>
            <div className="flex items-center gap-1 text-white/20">
              <TrendingUp className="w-3.5 h-3.5" />
              <ChevronRight className="w-3 h-3" />
            </div>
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
              <span className="text-xs font-bold text-white/60">历史异常复盘（最近 5 次）</span>
              <button onClick={() => setShowHistory(false)} className="p-1 rounded hover:bg-white/5">
                <X className="w-3 h-3 text-white/30" />
              </button>
            </div>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {incidentHistory.slice(-5).reverse().map((inc) => (
                <button
                  key={inc.id}
                  onClick={() => navigate(`/history/${inc.id}`)}
                  className="w-full flex items-center justify-between text-xs px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-info/60" />
                    <div className="text-left">
                      <div>
                        <span className="text-white/60 font-mono">#{inc.id.slice(-6)}</span>
                        <span className="text-white/20 mx-1">·</span>
                        <span className="text-danger/80">峰值 {inc.peakTemp.toFixed(1)}°C</span>
                      </div>
                      <div className="text-[10px] text-white/30 mt-0.5">
                        {fmtTime(inc.startTime)} → {fmtTime(inc.endTime)} · {Math.round((inc.endTime - inc.startTime) / 60000)} 分钟 · {inc.endNote}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-white/20 shrink-0" />
                </button>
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

      {showCloseEntry && !showCloseConfirm && (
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
            <p className="text-sm text-safe font-bold mb-1">确认结束本次异常？</p>
            <p className="text-xs text-white/40 mb-3">结束后将保留完整复盘记录，下次温度异常将作为新事件重新提醒</p>

            <div className="mb-3">
              <p className="text-[11px] text-white/40 mb-1.5">结束原因</p>
              <div className="flex flex-wrap gap-1.5">
                {endReasonOptions.map((o) => (
                  <button
                    key={o.value}
                    onClick={() => setCloseReason(o.value)}
                    className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${
                      closeReason === o.value
                        ? 'bg-safe/20 text-safe border border-safe/30'
                        : 'bg-white/5 text-white/50 border border-white/5 hover:bg-white/10'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-3">
              <p className="text-[11px] text-white/40 mb-1.5">备注（可选）</p>
              <input
                value={closeNote}
                onChange={(e) => setCloseNote(e.target.value)}
                placeholder="例如：已确认货物完好、制冷机已恢复工作等"
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-white/20 focus:outline-none focus:border-safe/30"
              />
            </div>

            <div className="flex gap-2">
              <button onClick={handleCloseIncident}
                className="flex-1 py-2.5 rounded-xl bg-safe text-white font-bold text-sm hover:bg-safe/90 transition-colors">
                确认结束并归档
              </button>
              <button onClick={handleCancelClose}
                className="flex-1 py-2.5 rounded-xl bg-white/5 text-white/50 text-sm hover:bg-white/10 transition-colors">
                继续观察
              </button>
            </div>
          </div>
        </div>
      )}

      {shouldAlert && !hasHandling && !showCloseEntry && !showCloseConfirm && (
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
