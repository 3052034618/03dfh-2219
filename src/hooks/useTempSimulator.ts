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
  const alertTriggered = useAppStore((s) => s.alertTriggered)
  const voiceAlertShown = useAppStore((s) => s.voiceAlertShown)
  const setVoiceAlertShown = useAppStore((s) => s.setVoiceAlertShown)
  const tempStatus = useAppStore((s) => s.tempStatus)
  const isRising = useAppStore((s) => s.isRising)
  const prevTriggeredRef = useRef(false)

  useEffect(() => {
    if (alertTriggered && !prevTriggeredRef.current && !voiceAlertShown) {
      setVoiceAlertShown(true)
      const msg = tempStatus === 'danger'
        ? '车厢温度已超上限，请立即停车检查！'
        : isRising
          ? '温度持续上升，请按流程自查。'
          : '车厢温度异常，请检查。'
      const utterance = new SpeechSynthesisUtterance(msg)
      utterance.lang = 'zh-CN'
      utterance.rate = 0.95
      utterance.pitch = 1.05
      speechSynthesis.cancel()
      speechSynthesis.speak(utterance)
    }
    prevTriggeredRef.current = alertTriggered
  }, [alertTriggered, voiceAlertShown, setVoiceAlertShown, tempStatus, isRising])
}
