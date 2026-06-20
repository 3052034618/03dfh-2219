import { Camera, Mic, Check, AlertTriangle, ImageIcon, Play, StopCircle, Square } from 'lucide-react'
import type { CheckStep as CheckStepType } from '@/store/useAppStore'
import { useRef, useState, useEffect } from 'react'

interface CheckStepCardProps {
  step: CheckStepType
  onComplete: (stepId: number, result: 'normal' | 'abnormal') => void
  onAddPhoto: (stepId: number, url: string) => void
  onAddVoice: (stepId: number, url: string, duration: number) => void
  isActive: boolean
}

const stepIcons: Record<string, string> = { door: '🚪', machine: '❄️', vent: '💨' }

export default function CheckStepCard({ step, onComplete, onAddPhoto, onAddVoice, isActive }: CheckStepCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const [isRecording, setIsRecording] = useState(false)
  const [recordDuration, setRecordDuration] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [recordError, setRecordError] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop()
      }
    }
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onAddPhoto(step.id, URL.createObjectURL(file))
    }
    e.target.value = ''
  }

  const startRecording = async () => {
    setRecordError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        const url = URL.createObjectURL(blob)
        onAddVoice(step.id, url, recordDuration)
        setRecordDuration(0)
      }

      mediaRecorder.start()
      setIsRecording(true)
      setRecordDuration(0)
      timerRef.current = setInterval(() => setRecordDuration((d) => d + 1), 1000)
    } catch {
      setRecordError('无法访问麦克风')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop()
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    setIsRecording(false)
  }

  const togglePlay = () => {
    if (!step.evidence.voice) return
    if (!audioRef.current) {
      audioRef.current = new Audio(step.evidence.voice)
      audioRef.current.onended = () => setIsPlaying(false)
    }
    if (isPlaying) { audioRef.current.pause(); setIsPlaying(false) }
    else { audioRef.current.currentTime = 0; audioRef.current.play().catch(() => {}); setIsPlaying(true) }
  }

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  const hasPhoto = !!step.evidence.photo
  const hasVoice = !!step.evidence.voice

  return (
    <div className={`rounded-2xl border p-4 transition-all duration-500 ${
      step.completed
        ? step.result === 'normal' ? 'bg-safe/10 border-safe/20' : 'bg-danger/10 border-danger/20'
        : isActive ? 'bg-surface border-info/30 shadow-lg shadow-info/5' : 'bg-surface/50 border-white/5 opacity-60'
    }`}>
      <div className="flex items-start gap-3">
        <div className={`flex items-center justify-center w-10 h-10 rounded-xl text-lg shrink-0 ${
          step.completed
            ? step.result === 'normal' ? 'bg-safe/20' : 'bg-danger/20'
            : 'bg-white/10'
        }`}>
          {step.completed ? (
            step.result === 'normal' ? <Check className="w-5 h-5 text-safe" /> : <AlertTriangle className="w-5 h-5 text-danger" />
          ) : <span>{stepIcons[step.icon]}</span>}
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

          {(hasPhoto || hasVoice) && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {hasPhoto && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5">
                  <ImageIcon className="w-3 h-3 text-info" />
                  <span className="text-xs text-info">已拍照</span>
                  {step.evidence.photo && (
                    <img src={step.evidence.photo} alt="证据" className="w-8 h-8 rounded object-cover ml-0.5" />
                  )}
                </span>
              )}
              {hasVoice && (
                <button
                  onClick={togglePlay}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 cursor-pointer hover:bg-white/10 transition-colors"
                >
                  {isPlaying ? <StopCircle className="w-3 h-3 text-info" /> : <Play className="w-3 h-3 text-info" />}
                  <span className="text-xs text-info">{isPlaying ? '播放中' : '语音备注'}</span>
                  {step.evidence.voiceDuration != null && (
                    <span className="text-xs text-white/30 font-mono">{fmt(step.evidence.voiceDuration)}</span>
                  )}
                </button>
              )}
            </div>
          )}

          {!step.completed && isActive && (
            <div className="mt-3 space-y-3">
              <div className="flex gap-2 flex-wrap">
                <button onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 text-white/60 text-xs hover:bg-white/10 transition-colors">
                  <Camera className="w-4 h-4" />拍照
                </button>
                {!isRecording ? (
                  <button onClick={startRecording}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 text-white/60 text-xs hover:bg-white/10 transition-colors">
                    <Mic className="w-4 h-4" />语音
                  </button>
                ) : (
                  <button onClick={stopRecording}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-danger/20 text-danger text-xs animate-pulse">
                    <Square className="w-3 h-3 fill-current" />录音中 {fmt(recordDuration)}
                  </button>
                )}
                {recordError && <span className="text-xs text-danger/70">{recordError}</span>}
                <input ref={fileInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileChange} />
              </div>

              <div className="flex gap-3">
                <button onClick={() => onComplete(step.id, 'normal')}
                  className="flex-1 py-3 rounded-xl bg-safe/20 text-safe font-bold text-sm hover:bg-safe/30 transition-colors">
                  ✓ 正常
                </button>
                <button onClick={() => onComplete(step.id, 'abnormal')}
                  className="flex-1 py-3 rounded-xl bg-danger/20 text-danger font-bold text-sm hover:bg-danger/30 transition-colors">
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
