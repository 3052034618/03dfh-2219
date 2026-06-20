import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import VoiceAlert from '@/components/VoiceAlert'
import CheckStepCard from '@/components/CheckStepCard'
import { ArrowLeft, CheckCircle, AlertCircle, Phone } from 'lucide-react'
import { useState } from 'react'

export default function Check() {
  const navigate = useNavigate()
  const checkSteps = useAppStore((s) => s.checkSteps)
  const completeStep = useAppStore((s) => s.completeStep)
  const addEvidence = useAppStore((s) => s.addEvidence)
  const checkCompleted = useAppStore((s) => s.checkCompleted)
  const voiceAlertShown = useAppStore((s) => s.voiceAlertShown)
  const currentTemp = useAppStore((s) => s.currentTemp)
  const tempStatus = useAppStore((s) => s.tempStatus)
  const isRising = useAppStore((s) => s.isRising)

  const [showAlert, setShowAlert] = useState(true)

  const activeStep = checkSteps.find((s) => !s.completed)
  const completedCount = checkSteps.filter((s) => s.completed).length

  const tempIsNormal = tempStatus === 'normal' && !isRising

  const handleComplete = (stepId: number, result: 'normal' | 'abnormal') => {
    completeStep(stepId, result)
  }

  const handleAddEvidence = (stepId: number, type: 'photo' | 'voice', url: string, duration?: number) => {
    addEvidence(stepId, type, url, duration)
  }

  return (
    <div className="h-full flex flex-col bg-base overflow-hidden">
      {voiceAlertShown && showAlert && <VoiceAlert />}

      <header className="flex items-center justify-between px-5 pt-5 pb-3 shrink-0">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1 text-white/60 hover:text-white/80 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm">返回</span>
        </button>
        <div className="flex items-center gap-2">
          <span className={`font-mono text-lg font-bold ${
            tempStatus === 'danger' ? 'text-danger' : isRising ? 'text-warn' : 'text-warn'
          }`}>
            {currentTemp.toFixed(1)}°C
          </span>
          {isRising && (
            <span className="text-xs text-warn/70">↑</span>
          )}
        </div>
      </header>

      <div className="px-5 pb-3 shrink-0">
        <div className="flex items-center gap-2 mb-2">
          <h1 className="text-lg font-bold text-white">三步自查</h1>
          <span className="text-xs text-white/40">{completedCount}/3 完成</span>
        </div>
        <div className="flex gap-1">
          {checkSteps.map((step) => (
            <div
              key={step.id}
              className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                step.completed
                  ? step.result === 'normal' ? 'bg-safe' : 'bg-danger'
                  : 'bg-white/10'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3">
        {checkSteps.map((step) => (
          <CheckStepCard
            key={step.id}
            step={step}
            onComplete={handleComplete}
            onAddEvidence={handleAddEvidence}
            isActive={activeStep?.id === step.id}
          />
        ))}
      </div>

      {checkCompleted && (
        <div className="px-4 pb-6 animate-slide-up shrink-0 space-y-2">
          {tempIsNormal ? (
            <button
              onClick={() => navigate('/')}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-safe text-base font-bold text-sm"
            >
              <CheckCircle className="w-5 h-5" />
              温度已恢复，返回监控
            </button>
          ) : (
            <button
              onClick={() => navigate('/help')}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-danger text-white font-bold text-base animate-pulse-slow"
            >
              <AlertCircle className="w-5 h-5" />
              温度未回落，联系调度
            </button>
          )}

          {!tempIsNormal && (
            <p className="text-center text-xs text-white/30">
              三步检查都完成了，但温度还没回安全区，建议联系调度
            </p>
          )}
        </div>
      )}

      {!checkCompleted && (
        <div className="px-4 pb-6 shrink-0">
          <div className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/5 text-white/30 text-xs">
            完成所有检查步骤后继续
          </div>
        </div>
      )}
    </div>
  )
}
