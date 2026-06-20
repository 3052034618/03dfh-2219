import { useEffect, useState } from 'react'
import { Volume2, X } from 'lucide-react'

export default function VoiceAlert() {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 2500)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 animate-fade-in" onClick={() => setVisible(false)}>
      <div className="flex flex-col items-center gap-4 animate-slide-up">
        <div className="relative w-24 h-24 rounded-full bg-danger/20 flex items-center justify-center animate-glow-danger">
          <Volume2 className="w-12 h-12 text-danger" />
          <div className="absolute inset-0 rounded-full border-2 border-danger/40 animate-ping" />
        </div>
        <p className="text-xl font-bold text-danger">车厢温度异常</p>
        <p className="text-sm text-white/60">请立即停车检查</p>
        <button
          onClick={() => setVisible(false)}
          className="mt-4 flex items-center gap-1 px-4 py-2 rounded-xl bg-white/10 text-white/70 text-sm"
        >
          <X className="w-4 h-4" />
          关闭提醒
        </button>
      </div>
    </div>
  )
}
