import { useEffect, useRef, useCallback } from 'react'
import { useAppStore } from '@/store/useAppStore'

export function useTempSimulator() {
  const setTemp = useAppStore((s) => s.setTemp)
  const tempStatus = useAppStore((s) => s.tempStatus)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const currentTempRef = useRef(-17.2)
  const phaseRef = useRef<'normal' | 'rising' | 'danger' | 'cooling'>('normal')
  const tickRef = useRef(0)

  const tick = useCallback(() => {
    tickRef.current += 1
    let temp = currentTempRef.current

    switch (phaseRef.current) {
      case 'normal':
        temp += (Math.random() - 0.5) * 0.2
        temp = Math.max(temp, -18.5)
        temp = Math.min(temp, -16.5)
        if (tickRef.current > 8) {
          phaseRef.current = 'rising'
          tickRef.current = 0
        }
        break
      case 'rising':
        temp += 0.3 + Math.random() * 0.4
        if (temp >= -14.0) {
          phaseRef.current = 'danger'
          tickRef.current = 0
        }
        break
      case 'danger':
        temp += (Math.random() - 0.3) * 0.3
        temp = Math.max(temp, -14.5)
        temp = Math.min(temp, -13.0)
        if (tickRef.current > 15) {
          phaseRef.current = 'cooling'
          tickRef.current = 0
        }
        break
      case 'cooling':
        temp -= 0.5 + Math.random() * 0.3
        if (temp <= -16.0) {
          phaseRef.current = 'normal'
          tickRef.current = 0
          temp = -17.0
        }
        break
    }

    currentTempRef.current = Math.round(temp * 10) / 10
    setTemp(currentTempRef.current)
  }, [setTemp])

  useEffect(() => {
    intervalRef.current = setInterval(tick, 2000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [tick])

  const forceRising = useCallback(() => {
    phaseRef.current = 'rising'
    tickRef.current = 0
  }, [])

  const forceCooling = useCallback(() => {
    phaseRef.current = 'cooling'
    tickRef.current = 0
  }, [])

  return { forceRising, forceCooling, tempStatus }
}

export function useVoiceAlert() {
  const tempStatus = useAppStore((s) => s.tempStatus)
  const voiceAlertShown = useAppStore((s) => s.voiceAlertShown)
  const setVoiceAlertShown = useAppStore((s) => s.setVoiceAlertShown)
  const prevStatusRef = useRef(tempStatus)

  useEffect(() => {
    if ((tempStatus === 'danger' || tempStatus === 'warning') && prevStatusRef.current === 'normal' && !voiceAlertShown) {
      setVoiceAlertShown(true)
      const utterance = new SpeechSynthesisUtterance('车厢温度异常，请立即检查！')
      utterance.lang = 'zh-CN'
      utterance.rate = 0.9
      utterance.pitch = 1.1
      speechSynthesis.speak(utterance)
    }
    prevStatusRef.current = tempStatus
  }, [tempStatus, voiceAlertShown, setVoiceAlertShown])
}
