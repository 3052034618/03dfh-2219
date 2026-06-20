import { create } from 'zustand'

export type TempStatus = 'normal' | 'warning' | 'danger'
export type StepResult = 'normal' | 'abnormal' | null
export type RiskLevel = 'low' | 'medium' | 'high'
export type HandlingStatus = 'none' | 'contacted' | 'parked' | 'observing'
export type EndReason = 'recovered' | 'dispatched' | 'manual' | null

export interface StepEvidence {
  photo: string | null
  voice: string | null
  voiceDuration: number | null
}

export interface CheckStep {
  id: number
  title: string
  description: string
  icon: string
  completed: boolean
  result: StepResult
  evidence: StepEvidence
}

export interface TempReading {
  time: number
  value: number
}

export interface TimelineEvent {
  id: string
  time: number
  type: 'alert' | 'check_start' | 'check_step' | 'check_done' | 'dispatch_contact' | 'handling' | 'dispatch_reply' | 'recovered' | 'incident_closed'
  label: string
  detail?: string
  temp?: number
  incidentId?: string
}

export interface IncidentSummary {
  id: string
  startTime: number
  endTime: number
  peakTemp: number
  minTemp: number
  endReason: EndReason
  steps: CheckStep[]
  tempReadings: TempReading[]
  timeline: TimelineEvent[]
  handling: HandlingStatus
  dispatchReply: string
  endNote: string
}

export interface ParkingSpot {
  name: string
  distance: number
  direction: string
  type: string
}

export interface VehicleTask {
  vehicleId: string
  licensePlate: string
  origin: string
  destination: string
  cargoType: string
  cargoIcon: string
  tempMin: number
  tempMax: number
  dispatchName: string
  dispatchId: string
  dispatchPhone: string
}

interface AppState {
  task: VehicleTask
  currentTemp: number
  tempHistory: number[]
  tempReadings: TempReading[]
  incidentStartIdx: number
  tempStatus: TempStatus
  risingCount: number
  isRising: boolean
  checkSteps: CheckStep[]
  voiceAlertShown: boolean
  checkCompleted: boolean
  tempRecovered: boolean
  pendingClose: boolean
  parkingSpots: ParkingSpot[]
  cargoRisk: { level: RiskLevel; suggestion: string }
  overTempStartTime: number | null
  alertTriggered: boolean
  handlingStatus: HandlingStatus
  checkTriggeredAt: number | null
  timeline: TimelineEvent[]
  incidentId: string | null
  dispatchReply: string
  incidentHistory: IncidentSummary[]
  incidentActive: boolean

  isInSafeZone: () => boolean
  setTemp: (temp: number) => void
  completeStep: (stepId: number, result: StepResult) => void
  addPhotoEvidence: (stepId: number, url: string) => void
  addVoiceEvidence: (stepId: number, url: string, duration: number) => void
  setVoiceAlertShown: (shown: boolean) => void
  setCheckCompleted: (completed: boolean) => void
  setTempRecovered: (recovered: boolean) => void
  setAlertTriggered: (triggered: boolean) => void
  setHandlingStatus: (status: HandlingStatus) => void
  setDispatchReply: (reply: string) => void
  markPendingClose: () => void
  cancelPendingClose: () => void
  closeIncident: (endReason: EndReason, endNote?: string) => void
  resetCheck: () => void
  resetIncident: () => void
}

const initialTask: VehicleTask = {
  vehicleId: 'VH-2024-0892',
  licensePlate: '京A·12345',
  origin: '北京冷库',
  destination: '上海配送中心',
  cargoType: '冷冻海鲜',
  cargoIcon: '🐟',
  tempMin: -18,
  tempMax: -15,
  dispatchName: '张调度',
  dispatchId: 'DP-007',
  dispatchPhone: '400-8888-5678',
}

const emptyEvidence: StepEvidence = { photo: null, voice: null, voiceDuration: null }

const initialCheckSteps: CheckStep[] = [
  { id: 1, title: '确认车门关严', description: '检查车厢门是否完全关闭，密封条是否完好', icon: 'door', completed: false, result: null, evidence: { ...emptyEvidence } },
  { id: 2, title: '查看制冷机', description: '确认制冷机组运行状态，是否有报警指示灯', icon: 'machine', completed: false, result: null, evidence: { ...emptyEvidence } },
  { id: 3, title: '检查回风口', description: '查看回风口是否被货物遮挡，气流是否通畅', icon: 'vent', completed: false, result: null, evidence: { ...emptyEvidence } },
]

const initialParkingSpots: ParkingSpot[] = [
  { name: '马驹桥服务区', distance: 12, direction: '前方', type: '高速服务区' },
  { name: '廊坊停车区', distance: 28, direction: '前方', type: '路边停车区' },
  { name: '采育收费站停车场', distance: 8, direction: '右前方', type: '收费站停车场' },
]

function getTempStatus(temp: number, task: VehicleTask): TempStatus {
  if (temp > task.tempMax) return 'danger'
  if (temp >= task.tempMax - 1) return 'warning'
  return 'normal'
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

function addTimelineEvent(state: AppState, event: Omit<TimelineEvent, 'id'>): TimelineEvent[] {
  return [...state.timeline, { ...event, id: uid(), incidentId: state.incidentId || undefined }]
}

export const useAppStore = create<AppState>((set, get) => ({
  task: initialTask,
  currentTemp: -17.2,
  tempHistory: [-17.5, -17.3, -17.2, -17.2, -17.1],
  tempReadings: [],
  incidentStartIdx: 0,
  tempStatus: 'normal',
  risingCount: 0,
  isRising: false,
  checkSteps: initialCheckSteps.map((s) => ({ ...s, evidence: { ...emptyEvidence } })),
  voiceAlertShown: false,
  checkCompleted: false,
  tempRecovered: false,
  pendingClose: false,
  parkingSpots: initialParkingSpots,
  cargoRisk: { level: 'low', suggestion: '暂无风险' },
  overTempStartTime: null,
  alertTriggered: false,
  handlingStatus: 'none',
  checkTriggeredAt: null,
  timeline: [],
  incidentId: null,
  dispatchReply: '',
  incidentHistory: [],
  incidentActive: false,

  isInSafeZone: () => {
    const s = get()
    return s.currentTemp >= s.task.tempMin && s.currentTemp <= s.task.tempMax && !s.isRising
  },

  setTemp: (temp: number) => {
    const state = get()
    const now = Date.now()
    const history = [...state.tempHistory, temp].slice(-10)

    const thirtyMinAgo = now - 30 * 60 * 1000
    const readings = [...state.tempReadings, { time: now, value: temp }]
      .filter((r) => r.time > thirtyMinAgo)

    const status = getTempStatus(temp, state.task)

    let risingCount = state.risingCount
    if (history.length >= 2 && history[history.length - 1] > history[history.length - 2]) {
      risingCount = Math.min(risingCount + 1, 99)
    } else if (history.length >= 2 && history[history.length - 1] < history[history.length - 2]) {
      risingCount = 0
    }

    const isRising = risingCount >= 3
    const needsAlert = status !== 'normal' || isRising

    let alertTriggered = state.alertTriggered
    let checkTriggeredAt = state.checkTriggeredAt
    let timeline = state.timeline
    let incidentId = state.incidentId
    let incidentActive = state.incidentActive
    let incidentStartIdx = state.incidentStartIdx
    let pendingClose = state.pendingClose

    if (needsAlert && !incidentActive && !state.handlingStatus) {
      alertTriggered = true
      incidentActive = true
      incidentId = uid()
      incidentStartIdx = readings.length - 1
      if (!checkTriggeredAt) checkTriggeredAt = now
      timeline = [...timeline, {
        id: uid(),
        time: now,
        type: 'alert' as const,
        label: isRising ? '温度持续上升，触发提醒' : status === 'danger' ? '温度超限，触发提醒' : '温度偏高，触发提醒',
        detail: `当前 ${temp.toFixed(1)}°C`,
        temp,
        incidentId,
      }]
    }

    if (!needsAlert && !incidentActive) {
      alertTriggered = false
    }

    let overTempStartTime = state.overTempStartTime
    if (status === 'danger' && !overTempStartTime) {
      overTempStartTime = now
    } else if (status === 'normal' && !isRising) {
      overTempStartTime = null
    }

    const overTempDuration = overTempStartTime ? (now - overTempStartTime) / 60000 : 0
    let riskLevel: RiskLevel = 'low'
    let riskSuggestion = '暂无风险'

    if (status === 'danger') {
      if (overTempDuration > 30) {
        riskLevel = 'high'
        riskSuggestion = '海鲜类货物超温超过30分钟，品质可能已受影响，建议立即停车检查并联系货主'
      } else if (overTempDuration > 10) {
        riskLevel = 'medium'
        riskSuggestion = '货物已超温，表面可能出现化霜，请尽快处理'
      } else {
        riskLevel = 'low'
        riskSuggestion = '温度刚超上限，及时处理可避免损失'
      }
    } else if (status === 'warning' || isRising) {
      riskLevel = 'low'
      riskSuggestion = isRising
        ? '温度持续上升中，建议尽早检查，避免超温'
        : '温度接近上限，请关注变化趋势'
    }

    const wasNotNormal = state.tempStatus !== 'normal' || state.isRising
    const isNowSafe = temp >= state.task.tempMin && temp <= state.task.tempMax && !isRising
    const tempRecovered = isNowSafe && wasNotNormal

    if (tempRecovered && incidentActive && !pendingClose) {
      pendingClose = true
      timeline = [...timeline, {
        id: uid(),
        time: now,
        type: 'recovered' as const,
        label: '温度恢复安全区',
        detail: `当前 ${temp.toFixed(1)}°C`,
        temp,
        incidentId: incidentId || undefined,
      }]
    }

    if (!isNowSafe && pendingClose) {
      pendingClose = false
    }

    set({
      currentTemp: temp,
      tempHistory: history,
      tempReadings: readings,
      incidentStartIdx,
      tempStatus: status,
      risingCount,
      isRising,
      overTempStartTime,
      cargoRisk: { level: riskLevel, suggestion: riskSuggestion },
      tempRecovered,
      pendingClose,
      alertTriggered,
      checkTriggeredAt,
      timeline,
      incidentId,
      incidentActive,
    })
  },

  completeStep: (stepId: number, result: StepResult) => {
    const state = get()
    const now = Date.now()
    const step = state.checkSteps.find((s) => s.id === stepId)

    set((s) => ({
      checkSteps: s.checkSteps.map((st) =>
        st.id === stepId ? { ...st, completed: true, result } : st
      ),
    }))

    const timeline = addTimelineEvent(state, {
      time: now,
      type: 'check_step',
      label: step ? step.title : `步骤${stepId}`,
      detail: result === 'normal' ? '正常' : '异常',
      temp: state.currentTemp,
    })

    const updatedState = get()
    const allCompleted = updatedState.checkSteps.every((s) => s.completed)
    if (allCompleted) {
      const tl = addTimelineEvent({ ...updatedState, timeline } as AppState, {
        time: now,
        type: 'check_done',
        label: '三步自查完成',
        detail: updatedState.checkSteps.map((s) => `${s.title}:${s.result === 'abnormal' ? '异常' : '正常'}`).join(' '),
        temp: updatedState.currentTemp,
      })
      set({ checkCompleted: true, timeline: tl })
    } else {
      set({ timeline })
    }
  },

  addPhotoEvidence: (stepId: number, url: string) => {
    set((state) => ({
      checkSteps: state.checkSteps.map((step) =>
        step.id === stepId
          ? { ...step, evidence: { ...step.evidence, photo: url } }
          : step
      ),
    }))
  },

  addVoiceEvidence: (stepId: number, url: string, duration: number) => {
    set((state) => ({
      checkSteps: state.checkSteps.map((step) =>
        step.id === stepId
          ? { ...step, evidence: { ...step.evidence, voice: url, voiceDuration: duration } }
          : step
      ),
    }))
  },

  setVoiceAlertShown: (shown: boolean) => set({ voiceAlertShown: shown }),
  setCheckCompleted: (completed: boolean) => set({ checkCompleted: completed }),
  setTempRecovered: (recovered: boolean) => set({ tempRecovered: recovered }),
  setAlertTriggered: (triggered: boolean) => set({ alertTriggered: triggered }),

  setHandlingStatus: (status: HandlingStatus) => {
    const state = get()
    const now = Date.now()
    const labels: Record<HandlingStatus, string> = {
      none: '',
      contacted: '已联系调度',
      parked: '已停车检查',
      observing: '继续观察中',
    }
    const timeline = status !== 'none' ? addTimelineEvent(state, {
      time: now,
      type: 'handling',
      label: labels[status],
      temp: state.currentTemp,
    }) : state.timeline
    set({ handlingStatus: status, timeline })
  },

  setDispatchReply: (reply: string) => {
    const state = get()
    const now = Date.now()
    const prevReply = state.dispatchReply
    if (reply && reply !== prevReply) {
      const timeline = addTimelineEvent(state, {
        time: now,
        type: 'dispatch_reply',
        label: '调度回复',
        detail: reply,
        temp: state.currentTemp,
      })
      set({ dispatchReply: reply, timeline })
    } else {
      set({ dispatchReply: reply })
    }
  },

  markPendingClose: () => {
    const s = get()
    if (s.incidentActive && s.isInSafeZone()) {
      set({ pendingClose: true })
    }
  },

  cancelPendingClose: () => set({ pendingClose: false }),

  closeIncident: (endReason: EndReason = 'recovered', endNote = '') => {
    const state = get()
    const now = Date.now()
    const startTime = state.checkTriggeredAt || now
    const startIdx = state.incidentStartIdx
    const readings = state.tempReadings.slice(startIdx)
    const values = readings.length > 0 ? readings.map((r) => r.value) : [state.currentTemp]
    const peakTemp = Math.max(...values)
    const minTemp = Math.min(...values)

    const stepsSnapshot: CheckStep[] = state.checkSteps.map((s) => ({
      ...s,
      evidence: { ...s.evidence },
    }))

    const timelineSnapshot = state.timeline.filter((e) => !state.incidentId || e.incidentId === state.incidentId)
    const endTimeline = [...timelineSnapshot, {
      id: uid(),
      time: now,
      type: 'incident_closed' as const,
      label: '异常已结束',
      detail: endNote || `峰值 ${peakTemp.toFixed(1)}°C，持续 ${Math.round((now - startTime) / 60000)} 分钟`,
      temp: state.currentTemp,
      incidentId: state.incidentId || undefined,
    }]

    const reasonLabel = endReason === 'recovered' ? '温度自动恢复' : endReason === 'dispatched' ? '调度确认结束' : '司机手动结束'

    const summary: IncidentSummary = {
      id: state.incidentId || uid(),
      startTime,
      endTime: now,
      peakTemp,
      minTemp,
      endReason,
      steps: stepsSnapshot,
      tempReadings: readings,
      timeline: endTimeline,
      handling: state.handlingStatus,
      dispatchReply: state.dispatchReply,
      endNote: endNote || reasonLabel,
    }

    set({
      incidentHistory: [...state.incidentHistory, summary],
      handlingStatus: 'none',
      alertTriggered: false,
      voiceAlertShown: false,
      checkTriggeredAt: null,
      checkCompleted: false,
      checkSteps: initialCheckSteps.map((s) => ({ ...s, evidence: { ...emptyEvidence } })),
      dispatchReply: '',
      incidentId: null,
      incidentActive: false,
      tempRecovered: false,
      pendingClose: false,
      incidentStartIdx: state.tempReadings.length,
      timeline: [],
    })
  },

  resetCheck: () =>
    set({
      checkSteps: initialCheckSteps.map((s) => ({ ...s, evidence: { ...emptyEvidence } })),
      checkCompleted: false,
      voiceAlertShown: false,
      alertTriggered: false,
      checkTriggeredAt: null,
    }),

  resetIncident: () =>
    set({
      handlingStatus: 'none',
      alertTriggered: false,
      voiceAlertShown: false,
      checkTriggeredAt: null,
      checkCompleted: false,
      checkSteps: initialCheckSteps.map((s) => ({ ...s, evidence: { ...emptyEvidence } })),
      dispatchReply: '',
      incidentId: null,
      incidentActive: false,
      pendingClose: false,
    }),
}))
