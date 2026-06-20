import { Camera, Mic, Check, AlertTriangle, ImageIcon, MicIcon } from 'lucide-react'
import type { CheckStep as CheckStepType } from '@/store/useAppStore'
import { useRef } from 'react'

interface CheckStepCardProps {
  step: CheckStepType
  onComplete: (stepId: number, result: 'normal' | 'abnormal') => void
  onAddEvidence: (stepId: number, type: 'photo' | 'voice', preview: string) => void
  isActive: boolean
}

const stepIcons: Record<string, string> = {
  door: '🚪',
  machine: '❄️',
  vent: '💨',
}

export default function CheckStepCard({ step, onComplete, onAddEvidence, isActive }: CheckStepCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handlePhoto = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const preview = URL.createObjectURL(file)
      onAddEvidence(step.id, 'photo', preview)
    }
  }

  const handleVoice = () => {
    onAddEvidence(step.id, 'voice', '语音备注已录制')
  }

  return (
    <div
      className={`
        rounded-2xl border p-4 transition-all duration-500
        ${step.completed
          ? step.result === 'normal'
            ? 'bg-safe/10 border-safe/20'
            : 'bg-danger/10 border-danger/20'
          : isActive
            ? 'bg-surface border-info/30 shadow-lg shadow-info/5'
            : 'bg-surface/50 border-white/5 opacity-60'
        }
      `}
    >
      <div className="flex items-start gap-3">
        <div
          className={`
            flex items-center justify-center w-10 h-10 rounded-xl text-lg shrink-0
            ${step.completed
              ? step.result === 'normal' ? 'bg-safe/20' : 'bg-danger/20'
              : 'bg-white/10'
            }
          `}
        >
          {step.completed ? (
            step.result === 'normal' ? (
              <Check className="w-5 h-5 text-safe" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-danger" />
            )
          ) : (
            <span>{stepIcons[step.icon]}</span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/30 font-mono">步骤 {step.id}</span>
            {step.completed && (
              <span className={`text-xs font-bold ${step.result === 'normal' ? 'text-safe' : 'text-danger'}`}>
                {step.result === 'normal' ? '正常' : '异常'}
              </span>
            )}
          </div>
          <h3 className="text-base font-bold text-white/90 mt-0.5">{step.title}</h3>
          <p className="text-xs text-white/40 mt-1">{step.description}</p>

          {step.evidence && (
            <div className="mt-2 flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/5">
              {step.evidence.type === 'photo' ? (
                <ImageIcon className="w-3 h-3 text-info" />
              ) : (
                <MicIcon className="w-3 h-3 text-info" />
              )}
              <span className="text-xs text-info">
                {step.evidence.type === 'photo' ? '已拍照' : '已录音'}
              </span>
              {step.evidence.type === 'photo' && step.evidence.preview && (
                <img
                  src={step.evidence.preview}
                  alt="证据"
                  className="w-8 h-8 rounded object-cover ml-1"
                />
              )}
            </div>
          )}

          {!step.completed && isActive && (
            <div className="mt-3 space-y-3">
              <div className="flex gap-2">
                <button
                  onClick={handlePhoto}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 text-white/60 text-xs hover:bg-white/10 transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  拍照
                </button>
                <button
                  onClick={handleVoice}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 text-white/60 text-xs hover:bg-white/10 transition-colors"
                >
                  <Mic className="w-4 h-4" />
                  语音
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => onComplete(step.id, 'normal')}
                  className="flex-1 py-3 rounded-xl bg-safe/20 text-safe font-bold text-sm hover:bg-safe/30 transition-colors"
                >
                  ✓ 正常
                </button>
                <button
                  onClick={() => onComplete(step.id, 'abnormal')}
                  className="flex-1 py-3 rounded-xl bg-danger/20 text-danger font-bold text-sm hover:bg-danger/30 transition-colors"
                >
                  ✗ 异常
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
