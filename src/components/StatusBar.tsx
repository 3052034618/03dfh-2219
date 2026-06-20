import { useAppStore, type TempStatus } from '@/store/useAppStore'

const statusConfig: Record<TempStatus, { color: string; label: string; dotColor: string }> = {
  normal: { color: 'bg-safe/20 text-safe border-safe/30', label: '正常', dotColor: 'bg-safe' },
  warning: { color: 'bg-warn/20 text-warn border-warn/30', label: '注意', dotColor: 'bg-warn' },
  danger: { color: 'bg-danger/20 text-danger border-danger/30', label: '异常', dotColor: 'bg-danger' },
}

export default function StatusBar() {
  const tempStatus = useAppStore((s) => s.tempStatus)
  const config = statusConfig[tempStatus]

  return (
    <div className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl border ${config.color} transition-all duration-500`}>
      <span className={`w-2 h-2 rounded-full ${config.dotColor} ${tempStatus === 'danger' ? 'animate-pulse' : ''}`} />
      <span className="text-sm font-bold tracking-wider">{config.label}</span>
    </div>
  )
}
