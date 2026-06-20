import { useMemo } from 'react'
import { useAppStore } from '@/store/useAppStore'

export default function SafeZoneBar() {
  const currentTemp = useAppStore((s) => s.currentTemp)
  const task = useAppStore((s) => s.task)
  const tempStatus = useAppStore((s) => s.tempStatus)

  const range = useMemo(() => {
    const min = task.tempMin - 4
    const max = task.tempMax + 5
    return { min, max, span: max - min }
  }, [task.tempMin, task.tempMax])

  const safeStart = ((task.tempMin - range.min) / range.span) * 100
  const safeWidth = ((task.tempMax - task.tempMin) / range.span) * 100
  const currentPos = Math.max(0, Math.min(100, ((currentTemp - range.min) / range.span) * 100))

  const pointerColor = tempStatus === 'danger' ? '#FF1744' : tempStatus === 'warning' ? '#FFB300' : '#00E676'

  return (
    <div className="px-4 py-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-white/40">{range.min}°C</span>
        <span className="text-xs text-info font-medium">
          安全区 {task.tempMin}°C ~ {task.tempMax}°C
        </span>
        <span className="text-xs text-white/40">{range.max}°C</span>
      </div>

      <div className="relative h-3 rounded-full overflow-hidden bg-white/5">
        <div
          className="absolute h-full rounded-full transition-all duration-700"
          style={{
            left: `${safeStart}%`,
            width: `${safeWidth}%`,
            background: 'linear-gradient(90deg, #00E676, #4FC3F7)',
            opacity: 0.6,
          }}
        />
        <div
          className="absolute h-full rounded-full transition-all duration-700"
          style={{
            left: `${safeStart + safeWidth}%`,
            width: `${100 - safeStart - safeWidth}%`,
            background: 'linear-gradient(90deg, #FFB300, #FF1744)',
            opacity: 0.3,
          }}
        />

        <div
          className="absolute top-1/2 -translate-y-1/2 transition-all duration-700 ease-out"
          style={{ left: `calc(${currentPos}% - 6px)` }}
        >
          <div
            className="w-3 h-3 rounded-full border-2 border-white shadow-lg"
            style={{ backgroundColor: pointerColor }}
          />
        </div>
      </div>
    </div>
  )
}
