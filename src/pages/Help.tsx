import { useNavigate } from 'react-router-dom'
import { useAppStore, type RiskLevel } from '@/store/useAppStore'
import { ArrowLeft, Phone, MapPin, Navigation, AlertTriangle, ShieldCheck, ArrowRight } from 'lucide-react'

const riskConfig: Record<RiskLevel, { color: string; bgColor: string; label: string }> = {
  low: { color: 'text-safe', bgColor: 'bg-safe', label: '低风险' },
  medium: { color: 'text-warn', bgColor: 'bg-warn', label: '中风险' },
  high: { color: 'text-danger', bgColor: 'bg-danger', label: '高风险' },
}

export default function Help() {
  const navigate = useNavigate()
  const task = useAppStore((s) => s.task)
  const parkingSpots = useAppStore((s) => s.parkingSpots)
  const cargoRisk = useAppStore((s) => s.cargoRisk)
  const currentTemp = useAppStore((s) => s.currentTemp)
  const tempStatus = useAppStore((s) => s.tempStatus)
  const checkSteps = useAppStore((s) => s.checkSteps)

  const risk = riskConfig[cargoRisk.level]
  const hasAbnormalStep = checkSteps.some((s) => s.result === 'abnormal')

  return (
    <div className="h-full flex flex-col bg-base overflow-y-auto">
      <header className="flex items-center justify-between px-5 pt-5 pb-3 shrink-0">
        <button
          onClick={() => navigate('/check')}
          className="flex items-center gap-1 text-white/60 hover:text-white/80 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm">返回</span>
        </button>
        <div className="flex items-center gap-2">
          <span className={`font-mono text-lg font-bold ${tempStatus === 'danger' ? 'text-danger' : 'text-warn'}`}>
            {currentTemp.toFixed(1)}°C
          </span>
        </div>
      </header>

      <div className="px-5 pb-4 shrink-0">
        <h1 className="text-lg font-bold text-white">求助与建议</h1>
        <p className="text-xs text-white/40 mt-1">温度未回落，建议采取以下措施</p>
      </div>

      <div className="flex-1 px-4 space-y-4 pb-8">
        <section className="rounded-2xl bg-surface border border-white/5 p-4 animate-slide-up">
          <div className="flex items-center gap-2 mb-3">
            <Phone className="w-5 h-5 text-safe" />
            <h2 className="text-base font-bold text-white">联系调度</h2>
          </div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm text-white/80">{task.dispatchName}</p>
              <p className="text-xs text-white/40">{task.dispatchId}</p>
            </div>
            <a
              href={`tel:${task.dispatchPhone}`}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-safe text-base font-bold text-sm"
            >
              <Phone className="w-4 h-4" />
              一键拨打
            </a>
          </div>
          <p className="text-xs text-white/40">{task.dispatchPhone}</p>
          {hasAbnormalStep && (
            <div className="mt-2 px-3 py-2 rounded-lg bg-danger/10 text-xs text-danger">
              自查发现异常项，请在通话中说明
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-surface border border-white/5 p-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-2 mb-3">
            <MapPin className="w-5 h-5 text-info" />
            <h2 className="text-base font-bold text-white">最近停车点</h2>
          </div>
          <div className="space-y-2">
            {parkingSpots.map((spot, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/8 transition-colors"
              >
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

        <section className="rounded-2xl bg-surface border border-white/5 p-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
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
              <div
                className={`h-full rounded-full ${risk.bgColor} transition-all duration-1000`}
                style={{
                  width: cargoRisk.level === 'high' ? '90%' : cargoRisk.level === 'medium' ? '60%' : '30%',
                }}
              />
            </div>
          </div>
          <p className="text-xs text-white/60 leading-relaxed">{cargoRisk.suggestion}</p>
          <div className="mt-3 flex items-center gap-1 text-xs text-info">
            <ShieldCheck className="w-3 h-3" />
            <span>货品：{task.cargoType}</span>
            <span className="text-white/20 mx-1">|</span>
            <span>要求：{task.tempMin}°C ~ {task.tempMax}°C</span>
          </div>
        </section>

        <button
          onClick={() => navigate('/')}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-surface border border-white/5 text-white/60 font-medium text-sm hover:bg-surface-light transition-colors"
        >
          返回仪表盘
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
