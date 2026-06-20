import { create } from 'zustand'

export type TempStatus = 'normal' | 'warning' | 'danger'
export type StepResult = 'normal' | 'abnormal' | null
export type RiskLevel = 'low' | 'medium' | 'high'
export type EvidenceType = 'photo' | 'voice' | null

export interface CheckStep {
  id: number
  title: string
  description: string
  icon: string
  completed: boolean
  result: StepResult
  evidence: { type: EvidenceType; url: string; duration?: number } | null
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
  tempStatus: TempStatus
  risingCount: number
  isRising: boolean
  checkSteps: CheckStep[]
  voiceAlertShown: boolean
  checkCompleted: boolean
  tempRecovered: boolean
  parkingSpots: ParkingSpot[]
  cargoRisk: {
    level: RiskLevel
    suggestion: string
  }
  overTempStartTime: number | null
  alertTriggered: boolean

  setTemp: (temp: number) => void
  completeStep: (stepId: number, result: StepResult) => void
  addEvidence: (stepId: number, type: 'photo' | 'voice', url: string, duration?: number) => void
  setVoiceAlertShown: (shown: boolean) => void
  setCheckCompleted: (completed: boolean) => void
  setTempRecovered: (recovered: boolean) => void
  setAlertTriggered: (triggered: boolean) => void
  resetCheck: () => void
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

const initialCheckSteps: CheckStep[] = [
  {
    id: 1,
    title: '确认车门关严',
    description: '检查车厢门是否完全关闭，密封条是否完好',
    icon: 'door',
    completed: false,
    result: null,
    evidence: null,
  },
  {
    id: 2,
    title: '查看制冷机',
    description: '确认制冷机组运行状态，是否有报警指示灯',
    icon: 'machine',
    completed: false,
    result: null,
    evidence: null,
  },
  {
    id: 3,
    title: '检查回风口',
    description: '查看回风口是否被货物遮挡，气流是否通畅',
    icon: 'vent',
    completed: false,
    result: null,
    evidence: null,
  },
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

export const useAppStore = create<AppState>((set, get) => ({
  task: initialTask,
  currentTemp: -17.2,
  tempHistory: [-17.5, -17.3, -17.2, -17.2, -17.1],
  tempStatus: 'normal',
  risingCount: 0,
  isRising: false,
  checkSteps: initialCheckSteps.map((s) => ({ ...s })),
  voiceAlertShown: false,
  checkCompleted: false,
  tempRecovered: false,
  parkingSpots: initialParkingSpots,
  cargoRisk: {
    level: 'low',
    suggestion: '暂无风险',
  },
  overTempStartTime: null,
  alertTriggered: false,

  setTemp: (temp: number) => {
    const state = get()
    const history = [...state.tempHistory, temp].slice(-10)
    const status = getTempStatus(temp, state.task)

    let risingCount = state.risingCount
    if (history.length >= 2 && history[history.length - 1] > history[history.length - 2]) {
      risingCount = Math.min(risingCount + 1, 99)
    } else if (history.length >= 2 && history[history.length - 1] < history[history.length - 2]) {
      risingCount = 0
    }

    const isRising = risingCount >= 3

    let alertTriggered = state.alertTriggered
    if ((status !== 'normal' || isRising) && !alertTriggered) {
      alertTriggered = true
    } else if (status === 'normal' && !isRising) {
      alertTriggered = false
    }

    let overTempStartTime = state.overTempStartTime
    if (status === 'danger' && !overTempStartTime) {
      overTempStartTime = Date.now()
    } else if (status === 'normal') {
      overTempStartTime = null
    }

    const overTempDuration = overTempStartTime ? (Date.now() - overTempStartTime) / 60000 : 0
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

    set({
      currentTemp: temp,
      tempHistory: history,
      tempStatus: status,
      risingCount,
      isRising,
      overTempStartTime,
      cargoRisk: { level: riskLevel, suggestion: riskSuggestion },
      tempRecovered: status === 'normal' && state.tempStatus !== 'normal' && !isRising,
      alertTriggered,
    })
  },

  completeStep: (stepId: number, result: StepResult) => {
    set((state) => ({
      checkSteps: state.checkSteps.map((step) =>
        step.id === stepId ? { ...step, completed: true, result } : step
      ),
    }))

    const state = get()
    const allCompleted = state.checkSteps.every((s) => s.id === stepId ? true : s.completed)
    if (allCompleted) {
      set({ checkCompleted: true })
    }
  },

  addEvidence: (stepId: number, type: 'photo' | 'voice', url: string, duration?: number) => {
    set((state) => ({
      checkSteps: state.checkSteps.map((step) =>
        step.id === stepId ? { ...step, evidence: { type, url, duration } } : step
      ),
    }))
  },

  setVoiceAlertShown: (shown: boolean) => set({ voiceAlertShown: shown }),
  setCheckCompleted: (completed: boolean) => set({ checkCompleted: completed }),
  setTempRecovered: (recovered: boolean) => set({ tempRecovered: recovered }),
  setAlertTriggered: (triggered: boolean) => set({ alertTriggered: triggered }),

  resetCheck: () =>
    set({
      checkSteps: initialCheckSteps.map((s) => ({ ...s })),
      checkCompleted: false,
      voiceAlertShown: false,
      alertTriggered: false,
    }),
}))
