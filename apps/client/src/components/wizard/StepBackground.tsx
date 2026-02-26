import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useWizardStore } from '@/stores/wizardStore'
import { open5eApi, type Open5eBackground } from '@/lib/open5e'
import { Button } from '@/components/ui/Button'

export function StepBackground() {
  const { data: wizardData, update, nextStep, prevStep } = useWizardStore()
  const [selected, setSelected] = useState<Open5eBackground | null>(null)
  const [error, setError] = useState('')

  const { data: backgrounds, isLoading } = useQuery({
    queryKey: ['open5e', 'backgrounds'],
    queryFn: open5eApi.getBackgrounds,
  })

  const handleNext = () => {
    if (!selected) { setError('Please select a background'); return }
    update({ background: selected.name.toLowerCase(), backgroundName: selected.name })
    nextStep()
  }

  return (
    <div className="flex flex-col gap-4">
      {isLoading ? (
        <div className="flex items-center justify-center py-12 text-gray-500">Loading backgrounds…</div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {backgrounds?.map((bg) => (
            <button
              key={bg.slug}
              type="button"
              onClick={() => { setSelected(bg); setError('') }}
              className={`rounded-lg border p-3 text-left transition-colors
                ${selected?.name === bg.name
                  ? 'border-amber-500 bg-amber-950 text-amber-300'
                  : 'border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-400'}`}
            >
              <div className="font-medium text-sm">{bg.name}</div>
              <div className="mt-0.5 text-xs text-gray-500 line-clamp-1">{bg.skill_proficiencies}</div>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4 text-sm space-y-1">
          <h3 className="font-semibold text-amber-400">{selected.name}</h3>
          <p className="text-xs text-gray-400"><span className="text-gray-300">Skills: </span>{selected.skill_proficiencies}</p>
          {selected.tool_proficiencies && <p className="text-xs text-gray-400"><span className="text-gray-300">Tools: </span>{selected.tool_proficiencies}</p>}
          <p className="text-xs text-gray-400 mt-1"><span className="text-gray-300">Feature — {selected.feature}: </span>{selected.feature_desc?.slice(0, 150)}…</p>
        </div>
      )}

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex justify-between pt-2">
        <Button variant="ghost" onClick={prevStep}>← Back</Button>
        <Button onClick={handleNext}>Next →</Button>
      </div>
    </div>
  )
}
