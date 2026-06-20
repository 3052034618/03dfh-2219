import { useAppStore } from '@/store/useAppStore'
import { MapPin, ArrowRight, Thermometer } from 'lucide-react'

export default function TaskCard() {
  const task = useAppStore((s) => s.task)
  const tempStatus = useAppStore((s) => s.tempStatus)

  return (
    <div className="mx-4 p-4 rounded-2xl bg-surface border border-white/5 animate-slide-up">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{task.cargoIcon}</span>
          <span className="text-sm font-bold text-white/90">{task.cargoType}</span>
        </div>
        <div
          className={`
            flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold
            ${tempStatus === 'danger' ? 'bg-danger/20 text-danger' : tempStatus === 'warning' ? 'bg-warn/20 text-warn' : 'bg-safe/20 text-safe'}
          `}
        >
          <Thermometer className="w-3 h-3" />
          {task.tempMin}°C ~ {task.tempMax}°C
        </div>
      </div>

      <div className="flex items-center gap-2">
        <MapPin className="w-4 h-4 text-info shrink-0" />
        <span className="text-sm text-white/70">{task.origin}</span>
        <ArrowRight className="w-4 h-4 text-white/30 shrink-0" />
        <span className="text-sm text-white/70">{task.destination}</span>
      </div>

      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-white/40">{task.licensePlate}</span>
        <span className="text-xs text-white/40">{task.vehicleId}</span>
      </div>
    </div>
  )
}
