import { useMemo } from 'react'
import { useAppStore } from '@/store/useAppStore'

interface TempTrendChartProps {
  height?: number
  showLabels?: boolean
}

export default function TempTrendChart({ height = 60, showLabels = true }: TempTrendChartProps) {
  const tempReadings = useAppStore((s) => s.tempReadings)
  const task = useAppStore((s) => s.task)
  const checkTriggeredAt = useAppStore((s) => s.checkTriggeredAt)

  const { path, safeMinY, safeMaxY, triggerX, minVal, maxVal } = useMemo(() => {
    if (tempReadings.length < 2) {
      return { path: '', safeMinY: 0, safeMaxY: 0, triggerX: 0, minVal: -20, maxVal: -14 }
    }

    const values = tempReadings.map((r) => r.value)
    const minV = Math.min(...values) - 1
    const maxV = Math.max(...values) + 1
    const range = maxV - minV
    const w = 280
    const h = height - 8

    const minTime = tempReadings[0].time
    const maxTime = tempReadings[tempReadings.length - 1].time
    const timeRange = maxTime - minTime || 1

    const points = tempReadings.map((r, i) => {
      const x = (i / (tempReadings.length - 1)) * w
      const y = h - ((r.value - minV) / range) * h
      return { x, y }
    })

    let d = `M ${points[0].x} ${points[0].y}`
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1]
      const curr = points[i]
      const cpx = (prev.x + curr.x) / 2
      d += ` C ${cpx} ${prev.y}, ${cpx} ${curr.y}, ${curr.x} ${curr.y}`
    }

    const sMinY = h - ((task.tempMin - minV) / range) * h
    const sMaxY = h - ((task.tempMax - minV) / range) * h
    const tX = checkTriggeredAt && checkTriggeredAt >= minTime
      ? ((checkTriggeredAt - minTime) / timeRange) * w
      : 0

    return {
      path: d,
      safeMinY: sMinY,
      safeMaxY: sMaxY,
      triggerX: tX,
      minVal: minV,
      maxVal: maxV,
    }
  }, [tempReadings, task.tempMin, task.tempMax, checkTriggeredAt, height])

  if (tempReadings.length < 2) {
    return (
      <div className="px-4 py-2">
        <div
          className="rounded-xl bg-surface border border-white/5 flex items-center justify-center"
          style={{ height }}
        >
          <span className="text-xs text-white/20">温度趋势采集中...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-2">
      <div className="rounded-xl bg-surface border border-white/5 p-2 overflow-hidden">
        {showLabels && (
          <div className="flex items-center justify-between mb-1 px-1">
            <span className="text-xs text-white/30">近30分钟温度趋势</span>
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-safe/50 rounded" />
              <span className="text-xs text-white/30">安全区</span>
              {triggerX > 0 && (
                <>
                  <span className="w-2 h-2 rounded-full bg-warn/50" />
                  <span className="text-xs text-white/30">触发检查</span>
                </>
              )}
            </div>
          </div>
        )}
        <svg viewBox="-4 -4 290 56" className="w-full" style={{ height: height - 16 }}>
          <rect
            x={0}
            y={safeMaxY}
            width={280}
            height={safeMinY - safeMaxY}
            fill="rgba(0, 230, 118, 0.06)"
            rx={2}
          />
          <line
            x1={0} y1={safeMinY} x2={280} y2={safeMinY}
            stroke="rgba(0, 230, 118, 0.2)" strokeWidth={0.5} strokeDasharray="3 3"
          />
          <line
            x1={0} y1={safeMaxY} x2={280} y2={safeMaxY}
            stroke="rgba(0, 230, 118, 0.2)" strokeWidth={0.5} strokeDasharray="3 3"
          />
          {triggerX > 0 && (
            <>
              <line
                x1={triggerX} y1={0} x2={triggerX} y2={48}
                stroke="rgba(255, 179, 0, 0.4)" strokeWidth={1} strokeDasharray="2 2"
              />
              <circle cx={triggerX} cy={4} r={2} fill="rgba(255, 179, 0, 0.7)" />
            </>
          )}
          <path
            d={path}
            fill="none"
            stroke="rgba(79, 195, 247, 0.8)"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          <circle
            cx={280}
            cy={safeMinY - ((tempReadings[tempReadings.length - 1]?.value || 0) - minVal) / (maxVal - minVal) * (safeMinY - 0)}
            r={2.5}
            fill="#4FC3F7"
          />
        </svg>
      </div>
    </div>
  )
}
