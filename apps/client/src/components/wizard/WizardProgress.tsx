interface Props {
  current: number
  total: number
  labels: string[]
}

export function WizardProgress({ current, total, labels }: Props) {
  return (
    <div className="mb-6">
      {/* Step label */}
      <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
        <span className="font-medium text-amber-400">{labels[current - 1]}</span>
        <span>Step {current} of {total}</span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-800">
        <div
          className="h-full rounded-full bg-amber-500 transition-all duration-300"
          style={{ width: `${((current - 1) / (total - 1)) * 100}%` }}
        />
      </div>
    </div>
  )
}
