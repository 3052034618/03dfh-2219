import { useMemo, useRef, useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAppStore, type TimelineEvent, type TempReading, type CheckStep } from '@/store/useAppStore'
import { ArrowLeft, TrendingUp, Thermometer, AlertTriangle, CheckCircle, Phone, Eye, Car, MessageSquare, RotateCcw, Copy, Check, Image, Mic, Play, Pause, FileText } from 'lucide-react'

const typeIcons: Record<TimelineEvent['type'], typeof Thermometer> = {
  alert: AlertTriangle,
  check_start: TrendingUp,
  check_step: CheckCircle,
  check_done: CheckCircle,
  dispatch_contact: Phone,
  handling: Car,
  dispatch_reply: MessageSquare,
  recovered: TrendingUp,
  incident_closed: RotateCcw,
}

const typeColors: Record<TimelineEvent['type'], string> = {
  alert: 'text-danger bg-danger/15',
  check_start: 'text-warn bg-warn/15',
  check_step: 'text-info bg-info/15',
  check_done: 'text-safe bg-safe/15',
  dispatch_contact: 'text-safe bg-safe/15',
  handling: 'text-info bg-info/15',
  dispatch_reply: 'text-warn bg-warn/15',
  recovered: 'text-safe bg-safe/15',
  incident_closed: 'text-white/50 bg-white/10',
}

function fmtTime(ts: number) {
  const d = new Date(ts)
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`
}

function fmtDate(ts: number) {
  const d = new Date(ts)
  return `${d.getMonth() + 1}月${d.getDate()}日 ${fmtTime(ts)}`
}

function fmtDuration(ms: number) {
  const min = Math.floor(ms / 60000)
  const sec = Math.floor((ms % 60000) / 1000)
  if (min > 60) {
    const h = Math.floor(min / 60)
    const m = min % 60
    return `${h}小时${m}分钟`
  }
  return min > 0 ? `${min}分${sec}秒` : `${sec}秒`
}

interface EvidencePlayerProps {
  step: CheckStep
}

function EvidencePlayer({ step }: EvidencePlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null)

  useEffect(() => {
    const onEnd = () => setPlaying(false)
    if (audioRef.current) audioRef.current.addEventListener('ended', onEnd)
    return () => {
      if (audioRef.current) audioRef.current.removeEventListener('ended', onEnd)
    }
  }, [step.evidence.voice])

  const togglePlay = () => {
    if (!audioRef.current || !step.evidence.voice) return
    if (playing) {
      audioRef.current.pause()
      setPlaying(false)
    } else {
      audioRef.current.play()
      setPlaying(true)
    }
  }

  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {step.evidence.photo && (
        <>
          <button
            onClick={() => setPreviewPhoto(step.evidence.photo)}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-info/10 text-info text-xs hover:bg-info/20 transition-colors"
          >
            <Image className="w-3.5 h-3.5" />
            <span>查看照片</span>
          </button>
          <div className="w-14 h-14 rounded-lg overflow-hidden border border-white/10 bg-white/5">
            <img src={step.evidence.photo} alt="证据" className="w-full h-full object-cover" />
          </div>
        </>
      )}
      {step.evidence.voice && (
        <>
          <audio ref={audioRef} src={step.evidence.voice} preload="metadata" />
          <button
            onClick={togglePlay}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-colors ${
              playing ? 'bg-safe/20 text-safe' : 'bg-safe/10 text-safe hover:bg-safe/20'
            }`}
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing ? '回放中…' : step.evidence.voiceDuration ? `回放 ${step.evidence.voiceDuration}秒` : '回放语音'}</span>
          </button>
        </>
      )}
      {!step.evidence.photo && !step.evidence.voice && (
        <span className="text-xs text-white/25">无证据</span>
      )}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setPreviewPhoto(null)}
        >
          <img src={previewPhoto} alt="证据预览" className="max-w-full max-h-full rounded-lg" />
        </div>
      )}
    </div>
  )
}

export default function IncidentReview() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const incidentHistory = useAppStore((s) => s.incidentHistory)
  const task = useAppStore((s) => s.task)

  const incident = useMemo(() => incidentHistory.find((i) => i.id === id), [incidentHistory, id])

  const [copied, setCopied] = useState(false)

  const chartData = useMemo(() => {
    if (!incident || incident.tempReadings.length < 2) {
      return { path: '', dots: [], viewBox: '0 0 300 120', safeMinY: 60, safeMaxY: 40 }
    }
    const values = incident.tempReadings.map((r: TempReading) => r.value)
    const minV = Math.min(...values) - 1
    const maxV = Math.max(...values) + 1
    const range = maxV - minV || 1
    const w = 300
    const h = 100

    const points = incident.tempReadings.map((r: TempReading, i: number) => ({
      x: (i / (incident.tempReadings.length - 1)) * w,
      y: h - ((r.value - minV) / range) * h,
    }))

    let d = `M ${points[0].x} ${points[0].y}`
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1]
      const curr = points[i]
      const cpx = (prev.x + curr.x) / 2
      d += ` C ${cpx} ${prev.y}, ${cpx} ${curr.y}, ${curr.x} ${curr.y}`
    }

    const sMinY = h - ((task.tempMin - minV) / range) * h
    const sMaxY = h - ((task.tempMax - minV) / range) * h

    const minTime = incident.tempReadings[0].time
    const maxTime = incident.tempReadings[incident.tempReadings.length - 1].time
    const timeRange = maxTime - minTime || 1

    const dots = incident.timeline.map((ev: TimelineEvent) => {
      const x = Math.max(0, Math.min(w, ((ev.time - minTime) / timeRange) * w))
      const y = ev.temp ? h - ((ev.temp - minV) / range) * h : h / 2
      return { x, y, event: ev }
    })

    return { path: d, dots, viewBox: `0 0 ${w} ${h + 20}`, safeMinY: sMinY, safeMaxY: sMaxY }
  }, [incident, task.tempMin, task.tempMax])

  const shareText = useMemo(() => {
    if (!incident) return ''
    const abnormalSteps = incident.steps.filter((s) => s.result === 'abnormal').length
    return [
      `【冷卫士异常复盘 编号#${incident.id.slice(-6)}】`,
      `车牌：${task.licensePlate}  货物：${task.cargoType}`,
      `起止：${fmtDate(incident.startTime)} → ${fmtDate(incident.endTime)}`,
      `持续：${fmtDuration(incident.endTime - incident.startTime)}`,
      `温度：峰值 ${incident.peakTemp.toFixed(1)}°C / 最低 ${incident.minTemp.toFixed(1)}°C / 要求 ${task.tempMin}~${task.tempMax}°C`,
      `检查：3 步 / 异常 ${abnormalSteps} 项`,
      `处置：${incident.handling === 'contacted' ? '已联系调度' : incident.handling === 'parked' ? '已停车检查' : incident.handling === 'observing' ? '继续观察' : '无'}`,
      `调度回复：${incident.dispatchReply || '无'}`,
      `结束结论：${incident.endNote}`,
    ].join('\n')
  }, [incident, task])

  const copyShareText = async () => {
    try {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = shareText
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch {
        /* ignore */
      }
      document.body.removeChild(ta)
    }
  }

  if (!incident) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-base p-8">
        <p className="text-white/40 text-center mb-4">该异常记录不存在或已被清理</p>
        <button
          onClick={() => navigate('/')}
          className="px-5 py-2 rounded-xl bg-info/15 text-info text-sm hover:bg-info/25 transition-colors"
        >
          返回仪表盘
        </button>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-base overflow-y-auto">
      <header className="flex items-center justify-between px-5 pt-5 pb-3 shrink-0">
        <button onClick={() => navigate('/')} className="flex items-center gap-1 text-white/60 hover:text-white/80 transition-colors">
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm">返回</span>
        </button>
        <span className="text-xs font-mono text-white/30">#{incident.id.slice(-8)}</span>
      </header>

      <div className="px-5 pb-3 shrink-0">
        <h1 className="text-lg font-bold text-white">异常复盘</h1>
        <p className="text-xs text-white/40 mt-1">{fmtDate(incident.startTime)}</p>
      </div>

      <div className="px-4 pb-3 shrink-0 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-surface border border-white/5 p-2.5">
          <p className="text-xs text-white/30">持续时长</p>
          <p className="text-sm font-bold text-white/90 mt-0.5">{fmtDuration(incident.endTime - incident.startTime)}</p>
        </div>
        <div className="rounded-xl bg-surface border border-danger/20 p-2.5">
          <p className="text-xs text-white/30">峰值温度</p>
          <p className="text-sm font-bold text-danger mt-0.5">{incident.peakTemp.toFixed(1)}°C</p>
        </div>
        <div className="rounded-xl bg-surface border border-safe/20 p-2.5">
          <p className="text-xs text-white/30">结束结论</p>
          <p className="text-xs font-bold text-safe mt-0.5 leading-tight">{incident.endNote}</p>
        </div>
      </div>

      <div className="px-4 pb-4 shrink-0">
        <div className="rounded-2xl bg-surface border border-white/5 p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-white/30">本次异常温度曲线</span>
            <div className="flex items-center gap-3 text-xs text-white/30">
              <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-info/60 rounded" />温度</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-safe/40" />安全区</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-warn/60" />事件</span>
            </div>
          </div>
          <svg viewBox={chartData.viewBox} className="w-full" style={{ height: 140 }}>
            <rect x={0} y={chartData.safeMaxY} width={300} height={chartData.safeMinY - chartData.safeMaxY} fill="rgba(0,230,118,0.06)" rx={2} />
            <line x1={0} y1={chartData.safeMinY} x2={300} y2={chartData.safeMinY} stroke="rgba(0,230,118,0.2)" strokeWidth={0.5} strokeDasharray="3 3" />
            <line x1={0} y1={chartData.safeMaxY} x2={300} y2={chartData.safeMaxY} stroke="rgba(0,230,118,0.2)" strokeWidth={0.5} strokeDasharray="3 3" />
            {chartData.path && <path d={chartData.path} fill="none" stroke="rgba(79,195,247,0.8)" strokeWidth={1.5} strokeLinecap="round" />}
            {chartData.dots.map((d: { x: number; y: number; event: TimelineEvent }, i: number) => (
              <g key={i}>
                <line x1={d.x} y1={0} x2={d.x} y2={100} stroke="rgba(255,179,0,0.2)" strokeWidth={0.5} strokeDasharray="2 2" />
                <circle cx={d.x} cy={d.y} r={3} fill={d.event.type === 'alert' ? '#FF1744' : d.event.type === 'recovered' || d.event.type === 'incident_closed' ? '#00E676' : '#FFB300'} />
              </g>
            ))}
          </svg>
        </div>
      </div>

      <div className="px-5 pb-2">
        <h2 className="text-sm font-bold text-white/80 flex items-center gap-1.5">
          <CheckCircle className="w-4 h-4 text-info" />三步检查结果
        </h2>
      </div>

      <div className="px-4 pb-2 flex flex-col gap-2">
        {incident.steps.map((step: CheckStep) => (
          <div key={step.id} className="rounded-xl bg-surface border border-white/5 p-3">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white/90">{step.title}</span>
                  {step.completed && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${step.result === 'normal' ? 'bg-safe/15 text-safe' : 'bg-danger/15 text-danger'}`}>
                      {step.result === 'normal' ? '正常' : step.result === 'abnormal' ? '异常' : '未判定'}
                    </span>
                  )}
                </div>
                <p className="text-xs text-white/30 mt-0.5">{step.description}</p>
                <EvidencePlayer step={step} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {incident.handling !== 'none' || incident.dispatchReply ? (
        <div className="px-5 py-2">
          <h2 className="text-sm font-bold text-white/80 flex items-center gap-1.5">
            <Phone className="w-4 h-4 text-warn" />调度沟通
          </h2>
        </div>
      ) : null}

      {incident.handling !== 'none' && (
        <div className="px-4 pb-2">
          <div className="rounded-xl bg-info/10 border border-info/20 p-3">
            <p className="text-xs text-white/30">处置状态</p>
            <p className="text-sm font-bold text-info mt-0.5">
              {incident.handling === 'contacted' ? '已联系调度' : incident.handling === 'parked' ? '已停车检查' : '继续观察中'}
            </p>
          </div>
        </div>
      )}

      {incident.dispatchReply && (
        <div className="px-4 pb-2">
          <div className="rounded-xl bg-warn/10 border border-warn/20 p-3">
            <p className="text-xs text-white/30">调度回复</p>
            <p className="text-sm text-white/90 mt-0.5">{incident.dispatchReply}</p>
          </div>
        </div>
      )}

      <div className="px-5 py-2">
        <h2 className="text-sm font-bold text-white/80 flex items-center gap-1.5">
          <FileText className="w-4 h-4 text-safe" />处置时间线
        </h2>
      </div>

      <div className="px-4 pb-4">
        <div className="relative pl-6">
          <div className="absolute left-[9px] top-2 bottom-2 w-px bg-white/10" />
          {incident.timeline.map((ev: TimelineEvent, i: number) => {
            const Icon = typeIcons[ev.type]
            const color = typeColors[ev.type]
            return (
              <div key={ev.id} className="relative pb-5">
                <div className={`absolute left-[-15px] top-1 w-5 h-5 rounded-full flex items-center justify-center ${color}`}>
                  <Icon className="w-2.5 h-2.5" />
                </div>
                <div className="ml-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-bold text-white/90">{ev.label}</span>
                    <span className="text-xs text-white/30 font-mono">{fmtTime(ev.time)}</span>
                  </div>
                  {ev.detail && <p className="text-xs text-white/50 mt-0.5">{ev.detail}</p>}
                  {ev.temp != null && (
                    <span className="text-xs text-white/30 font-mono mt-0.5 inline-block">{ev.temp.toFixed(1)}°C</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="px-5 py-2">
        <h2 className="text-sm font-bold text-white/80 flex items-center gap-1.5">
          <MessageSquare className="w-4 h-4 text-white/50" />交接分享文本
        </h2>
      </div>

      <div className="px-4 pb-8">
        <div className="rounded-2xl bg-surface border border-white/5 p-3">
          <pre className="text-[11px] leading-relaxed text-white/70 whitespace-pre-wrap font-sans">{shareText}</pre>
          <button
            onClick={copyShareText}
            className={`mt-3 w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
              copied ? 'bg-safe/15 text-safe' : 'bg-info/15 text-info hover:bg-info/25'
            }`}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? '已复制到剪贴板' : '一键复制分享文本'}
          </button>
        </div>
      </div>
    </div>
  )
}
