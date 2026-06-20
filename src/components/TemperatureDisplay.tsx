import { useAppStore, type TempStatus } from '@/store/useAppStore'
import { Thermometer } from 'lucide-react'

const statusColors: Record<TempStatus, { text: string; glow: string; bg: string; label: string }> = {
  normal: { text: 'text-safe', glow: 'glow-safe', bg: 'bg-safe/10', label: '正常' },
  warning: { text: 'text-warn', glow: 'glow-warn', bg: 'bg-warn/10', label: '注意' },
  danger: { text: 'text-danger', glow: 'glow-danger', bg: 'bg-danger/10', label: '异常' },
}

export default function TemperatureDisplay() {
  const currentTemp = useAppStore((s) => s.currentTemp)
  const tempStatus = useAppStore((s) => s.tempStatus)
  const risingCount = useAppStore((s) => s.risingCount)

  const colors = statusColors[tempStatus]
  const isRising = risingCount >= 2

  return (
    <div className="flex flex-col items-center justify-center py-6">
      <div
        className={`
          relative flex flex-col items-center justify-center
          w-52 h-52 rounded-full
          ${colors.bg} ${colors.glow}
          transition-all duration-700 ease-in-out
        `}
      >
        <div className={`font-mono font-bold text-7xl tracking-tight ${colors.text} transition-colors duration-700`}>
          {currentTemp.toFixed(1)}
        </div>
        <div className={`text-lg font-medium ${colors.text} mt-1 transition-colors duration-700`}>
          °C
        </div>
        {isRising && (
          <div className="absolute -top-1 -right-1 flex items-center gap-1 bg-danger/20 rounded-full px-2 py-0.5">
            <Thermometer className="w-3 h-3 text-danger" />
            <span className="text-xs text-danger font-medium">升温中</span>
          </div>
        )}
      </div>
    </div>
  )
}
