import { useNavigate } from 'react-router-dom'
import { useAppStore, type HandlingStatus, type RiskLevel } from '@/store/useAppStore'
import {
  ArrowLeft, Phone, MapPin, Navigation, AlertTriangle,
  ArrowRight, CheckCircle, Eye, Radio, Car, FileText, Copy, Check, MessageSquare,
} from 'lucide-react'
import { useMemo, useState } from 'react'

const riskConfig: Record<RiskLevel, { color: string; bgColor: string; label: string }> = {
  low: { color: 'text-safe', bgColor: 'bg-safe', label: '低风险' },
  medium: { color: 'text-warn', bgColor: 'bg-warn', label: '中风险' },
  high: { color: 'text-danger', bgColor: 'bg-danger', label: '高风险' },
}

const handlingOptions: { value: HandlingStatus; label: string; icon: typeof Phone; color: string }[] = [
  { value: 'contacted', label: '已联系调度', icon: Phone, color: 'bg-safe/20 text-safe border-safe/30' },
  { value: 'parked', label: '已停车检查', icon: Car, color: 'bg-info/20 text-info border-info/30' },
  { value: 'observing', label: '继续观察', icon: Eye, color: 'bg-warn/20 text-warn border-warn/30' },
]

const dispatchReplyPresets = ['停车等待指示', '继续行驶观察', '就近返仓', '联系货主确认', '保持当前路线']

export default function Help() {
  const navigate = useNavigate()
  const task = useAppStore((s) => s.task)
  const parkingSpots = useAppStore((s) => s.parkingSpots)
  const cargoRisk = useAppStore((s) => s.cargoRisk)
  const currentTemp = useAppStore((s) => s.currentTemp)
  const tempStatus = useAppStore((s) => s.tempStatus)
  const isRising = useAppStore((s) => s.isRising)
  const checkSteps = useAppStore((s) => s.checkSteps)
  const handlingStatus = useAppStore((s) => s.handlingStatus)
  const setHandlingStatus = useAppStore((s) => s.setHandlingStatus)
  const dispatchReply = useAppStore((s) => s.dispatchReply)
  const setDispatchReply = useAppStore((s) => s.setDispatchReply)
  const markPendingClose = useAppStore((s) => s.markPendingClose)
  const incidentActive = useAppStore((s) => s.incidentActive)
  const checkCompleted = useAppStore((s) => s.checkCompleted)

  const risk = riskConfig[cargoRisk.level]
  const abnormalSteps = checkSteps.filter((s) => s.result === 'abnormal')
  const nearestSpot = parkingSpots[0]
  const isInSafe = currentTemp >= task.tempMin && currentTemp <= task.tempMax && !isRising

  const [copied, setCopied] = useState(false)
  const [replyInput, setReplyInput] = useState(dispatchReply)

  const callScript = useMemo(() => {
    const parts: string[] = []
    parts.push(`车次 ${task.vehicleId}，车牌 ${task.licensePlate}，`)
    parts.push(`${task.origin} → ${task.destination}，货品：${task.cargoType}。`)
    parts.push(`当前厢温 ${currentTemp.toFixed(1)}°C，要求 ${task.tempMin}°C ~ ${task.tempMax}°C，`)
    if (tempStatus === 'danger') parts.push('已超限。')
    else if (isRising) parts.push('持续上升中。')
    else parts.push('偏高。')

    const results = checkSteps.map((s) => {
      let r = `${s.title}：${s.result === 'abnormal' ? '异常' : '正常'}`
      if (s.evidence.photo) r += '（有照片）'
      if (s.evidence.voice) r += '（有语音备注）'
      return r
    })
    parts.push(`三步自查——${results.join('；')}。`)

    if (abnormalSteps.length > 0) {
      parts.push(`异常项：${abnormalSteps.map((s) => s.title).join('、')}。`)
    }

    parts.push(`最近停车点：${nearestSpot.name}，${nearestSpot.distance}km，${nearestSpot.direction}。`)
    return parts.join('')
  }, [task, currentTemp, tempStatus, isRising, checkSteps, abnormalSteps, nearestSpot])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(callScript)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = callScript
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleSaveReply = () => {
    setDispatchReply(replyInput)
  }

  const handleBackToDashboard = () => {
    if (isInSafe && incidentActive && checkCompleted) {
      markPendingClose()
    }
    navigate('/')
  }

  return (
    <div className="h-full flex flex-col bg-base overflow-y-auto">
      <header className="flex items-center justify-between px-5 pt-5 pb-3 shrink-0">
        <button onClick={() => navigate('/check')} className="flex items-center gap-1 text-white/60 hover:text-white/80 transition-colors">
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm">返回</span>
        </button>
        <div className="flex items-center gap-2">
          <span className={`font-mono text-lg font-bold ${tempStatus === 'danger' ? 'text-danger' : 'text-warn'}`}>
            {currentTemp.toFixed(1)}°C
          </span>
          {isRising && <span className="text-xs text-warn/70">↑</span>}
        </div>
      </header>

      <div className="px-5 pb-3 shrink-0">
        <h1 className="text-lg font-bold text-white">求助与建议</h1>
        <p className="text-xs text-white/40 mt-1">{isInSafe ? '温度已回到安全区' : '温度未回落，建议联系调度'}</p>
      </div>

      <div className="flex-1 px-4 space-y-4 pb-8">
        <section className="rounded-2xl bg-danger/10 border border-danger/20 p-4 animate-slide-up">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-5 h-5 text-danger" />
            <h2 className="text-base font-bold text-white">通话稿</h2>
            <button onClick={handleCopy}
              className="ml-auto flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-white/60 text-xs hover:bg-white/15 transition-colors">
              {copied ? <Check className="w-3 h-3 text-safe" /> : <Copy className="w-3 h-3" />}
              {copied ? '已复制' : '一键复制'}
            </button>
          </div>
          <p className="text-sm text-white/80 leading-relaxed">{callScript}</p>
        </section>

        <section className="rounded-2xl bg-surface border border-white/5 p-4 animate-slide-up" style={{ animationDelay: '0.05s' }}>
          <div className="flex items-center gap-2 mb-3">
            <Phone className="w-5 h-5 text-safe" />
            <h2 className="text-base font-bold text-white">联系调度</h2>
          </div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm text-white/80">{task.dispatchName}</p>
              <p className="text-xs text-white/40">{task.dispatchId}</p>
            </div>
            <a href={`tel:${task.dispatchPhone}`}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-safe text-base font-bold text-sm">
              <Phone className="w-4 h-4" />一键拨打
            </a>
          </div>
          <p className="text-xs text-white/40">{task.dispatchPhone}</p>
        </section>

        <section className="rounded-2xl bg-surface border border-white/5 p-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-2 mb-3">
            <MapPin className="w-5 h-5 text-info" />
            <h2 className="text-base font-bold text-white">最近停车点</h2>
          </div>
          <div className="space-y-2">
            {parkingSpots.map((spot, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-info/10">
                    <Navigation className="w-4 h-4 text-info" />
                  </div>
                  <div>
                    <p className="text-sm text-white/90 font-medium">{spot.name}</p>
                    <p className="text-xs text-white/40">{spot.type}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-info">{spot.distance}km</p>
                  <p className="text-xs text-white/40">{spot.direction}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-surface border border-white/5 p-4 animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className={`w-5 h-5 ${risk.color}`} />
            <h2 className="text-base font-bold text-white">货品风险</h2>
          </div>
          <div className="mb-3">
            <div className="flex items-center gap-2 mb-1">
              <div className={`w-2 h-2 rounded-full ${risk.bgColor}`} />
              <span className={`text-sm font-bold ${risk.color}`}>{risk.label}</span>
            </div>
            <div className="h-2 rounded-full bg-white/5 overflow-hidden">
              <div className={`h-full rounded-full ${risk.bgColor} transition-all duration-1000`}
                style={{ width: cargoRisk.level === 'high' ? '90%' : cargoRisk.level === 'medium' ? '60%' : '30%' }} />
            </div>
          </div>
          <p className="text-xs text-white/60 leading-relaxed">{cargoRisk.suggestion}</p>
        </section>

        <section className="rounded-2xl bg-surface border border-white/5 p-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center gap-2 mb-3">
            <Radio className="w-5 h-5 text-info" />
            <h2 className="text-base font-bold text-white">处置记录</h2>
          </div>
          <div className="space-y-2 mb-4">
            {handlingOptions.map((opt) => (
              <button key={opt.value} onClick={() => setHandlingStatus(opt.value)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 ${
                  handlingStatus === opt.value ? opt.color + ' border-current' : 'bg-white/5 border-white/5 text-white/50'
                }`}>
                <opt.icon className="w-4 h-4" />
                <span className="text-sm font-medium">{opt.label}</span>
                {handlingStatus === opt.value && <CheckCircle className="w-4 h-4 ml-auto" />}
              </button>
            ))}
          </div>

          {handlingStatus !== 'none' && (
            <div className="border-t border-white/5 pt-3">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="w-4 h-4 text-warn" />
                <span className="text-sm font-bold text-white/80">调度回复</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {dispatchReplyPresets.map((p) => (
                  <button key={p} onClick={() => { setReplyInput(p); setDispatchReply(p) }}
                    className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${
                      replyInput === p ? 'bg-warn/20 text-warn' : 'bg-white/5 text-white/40 hover:bg-white/10'
                    }`}>
                    {p}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text" value={replyInput} onChange={(e) => setReplyInput(e.target.value)}
                  placeholder="或输入调度回复..."
                  className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white/80 text-sm placeholder:text-white/20 focus:outline-none focus:border-info/50"
                />
                <button onClick={handleSaveReply}
                  className="px-3 py-2 rounded-xl bg-info/20 text-info text-xs font-bold hover:bg-info/30 transition-colors">
                  保存
                </button>
              </div>
              {dispatchReply && (
                <p className="mt-2 text-xs text-warn/70">当前建议：{dispatchReply}</p>
              )}
            </div>
          )}
        </section>

        <button onClick={handleBackToDashboard}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-surface border border-white/5 text-white/60 font-medium text-sm hover:bg-surface-light transition-colors">
          返回仪表盘
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
