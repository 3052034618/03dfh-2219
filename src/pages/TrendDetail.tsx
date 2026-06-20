import { useNavigate } from 'react-router-dom'
import { useAppStore, type TimelineEvent, type TempReading } from '@/store/useAppStore'
import { ArrowLeft, TrendingUp, Thermometer, AlertTriangle, CheckCircle, Phone, Eye, Car, MessageSquare, RotateCcw } from 'lucide-react'
import { useMemo } from 'react'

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

export default function TrendDetail() {
  const navigate = useNavigate()
  const allReadings = useAppStore((s) => s.tempReadings)
  const incidentStartIdx = useAppStore((s) => s.incidentStartIdx)
  const incidentId = useAppStore((s) => s.incidentId)
  const incidentActive = useAppStore((s) => s.incidentActive)
  const task = useAppStore((s) => s.task)
  const allTimeline = useAppStore((s) => s.timeline)
  const currentTemp = useAppStore((s) => s.currentTemp)
  const tempStatus = useAppStore((s) => s.tempStatus)

  const tempReadings = useMemo(() => {
    if (incidentActive && incidentStartIdx < allReadings.length) {
      return allReadings.slice(incidentStartIdx)
    }
    return allReadings.slice(-Math.min(allReadings.length, 30))
  }, [allReadings, incidentActive, incidentStartIdx])

  const timeline = useMemo(() => {
    if (incidentActive && incidentId) {
      return allTimeline.filter((e) => e.incidentId === incidentId)
    }
    return allTimeline
  }, [allTimeline, incidentActive, incidentId])

  const { path, dots, viewBox, safeMinY, safeMaxY } = useMemo(() => {
    if (tempReadings.length < 2) return { path: '', dots: [], viewBox: '0 0 300 120', safeMinY: 60, safeMaxY: 40 }

    const values = tempReadings.map((r) => r.value)
    const minV = Math.min(...values) - 1
    const maxV = Math.max(...values) + 1
    const range = maxV - minV || 1
    const w = 300
    const h = 100

    const points = tempReadings.map((r, i) => ({
      x: (i / (tempReadings.length - 1)) * w,
      y: h - ((r.value - minV) / range) * h,
      value: r.value,
      time: r.time,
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

    const minTime = tempReadings[0].time
    const maxTime = tempReadings[tempReadings.length - 1].time
    const timeRange = maxTime - minTime || 1

    const dots = timeline.map((ev) => {
      const x = Math.max(0, Math.min(w, ((ev.time - minTime) / timeRange) * w))
      const y = ev.temp ? h - ((ev.temp - minV) / range) * h : h / 2
      return { x, y, event: ev }
    })

    return { path: d, dots, viewBox: `0 0 ${w} ${h + 20}`, safeMinY: sMinY, safeMaxY: sMaxY }
  }, [tempReadings, task.tempMin, task.tempMax, timeline])

  return (
    <div className="h-full flex flex-col bg-base overflow-y-auto">
      <header className="flex items-center justify-between px-5 pt-5 pb-3 shrink-0">
        <button onClick={() => navigate('/')} className="flex items-center gap-1 text-white/60 hover:text-white/80 transition-colors">
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm">返回</span>
        </button>
        <div className="flex items-center gap-2">
          <span className={`font-mono text-lg font-bold ${tempStatus === 'danger' ? 'text-danger' : tempStatus === 'warning' ? 'text-warn' : 'text-safe'}`}>
            {currentTemp.toFixed(1)}°C
          </span>
        </div>
      </header>

      <div className="px-5 pb-3 shrink-0">
        <h1 className="text-lg font-bold text-white">温度趋势详情</h1>
        <p className="text-xs text-white/40 mt-1">
          {incidentActive ? '当前异常过程温度走势' : '近段时间温度走势'}
        </p>
      </div>

      <div className="px-4 pb-4 shrink-0">
        <div className="rounded-2xl bg-surface border border-white/5 p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-white/30">温度曲线</span>
            <div className="flex items-center gap-3 text-xs text-white/30">
              <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-info/60 rounded" />温度</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-safe/40" />安全区</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-warn/60" />事件</span>
            </div>
          </div>
          <svg viewBox={viewBox} className="w-full" style={{ height: 140 }}>
            <rect x={0} y={safeMaxY} width={300} height={safeMinY - safeMaxY} fill="rgba(0,230,118,0.06)" rx={2} />
            <line x1={0} y1={safeMinY} x2={300} y2={safeMinY} stroke="rgba(0,230,118,0.2)" strokeWidth={0.5} strokeDasharray="3 3" />
            <line x1={0} y1={safeMaxY} x2={300} y2={safeMaxY} stroke="rgba(0,230,118,0.2)" strokeWidth={0.5} strokeDasharray="3 3" />
            {path && <path d={path} fill="none" stroke="rgba(79,195,247,0.8)" strokeWidth={1.5} strokeLinecap="round" />}
            {dots.map((d, i) => (
              <g key={i}>
                <line x1={d.x} y1={0} x2={d.x} y2={100} stroke="rgba(255,179,0,0.2)" strokeWidth={0.5} strokeDasharray="2 2" />
                <circle cx={d.x} cy={d.y} r={3} fill={d.event.type === 'alert' ? '#FF1744' : d.event.type === 'recovered' ? '#00E676' : '#FFB300'} />
              </g>
            ))}
          </svg>
        </div>
      </div>

      <div className="px-5 pb-3">
        <h2 className="text-sm font-bold text-white/80">处置时间线</h2>
      </div>

      <div className="flex-1 px-4 pb-8">
        {timeline.length === 0 ? (
          <div className="flex items-center justify-center py-12 text-white/20 text-sm">
            {incidentActive ? '当前异常暂无事件记录' : '暂无历史事件，温度正常监控中'}
          </div>
        ) : (
          <div className="relative pl-6">
            <div className="absolute left-[9px] top-2 bottom-2 w-px bg-white/10" />
            {timeline.map((ev, i) => {
              const Icon = typeIcons[ev.type]
              const color = typeColors[ev.type]
              return (
                <div key={ev.id} className="relative pb-5 animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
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
        )}
      </div>
    </div>
  )
}
