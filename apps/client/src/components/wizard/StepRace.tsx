import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useWizardStore } from '@/stores/wizardStore'
import { open5eApi, type Open5eRace } from '@/lib/open5e'
import { Button } from '@/components/ui/Button'

export function StepRace() {
  const { data: wizardData, update, nextStep, prevStep } = useWizardStore()
  const [selected, setSelected] = useState<Open5eRace | null>(null)
  const [error, setError] = useState('')

  const { data: races, isLoading } = useQuery({
    queryKey: ['open5e', 'races'],
    queryFn: open5eApi.getRaces,
  })

  const handleNext = () => {
    if (!selected) { setError('Please select a race'); return }
    update({
      race: selected.slug,
      raceName: selected.name,
      raceTraits: selected.traits,
      speed: selected.speed?.walk ?? 30,
    })
    nextStep()
  }

  return (
    <div className="flex flex-col gap-4">
      {isLoading ? (
        <div className="flex items-center justify-center py-12 text-gray-500">Loading races…</div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {races?.map((race) => (
            <button
              key={race.slug}
              type="button"
              onClick={() => { setSelected(race); setError('') }}
              className={`rounded-lg border p-3 text-left transition-colors
                ${selected?.slug === race.slug
                  ? 'border-amber-500 bg-amber-950 text-amber-300'
                  : 'border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-400'}`}
            >
              <div className="font-medium">{race.name}</div>
              <div className="mt-0.5 text-xs text-gray-500">Speed {race.speed?.walk ?? 30} ft</div>
            </button>
          ))}
        </div>
      )}

      {/* Detail panel for selected race */}
      {selected && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4 text-sm">
          <h3 className="mb-2 font-semibold text-amber-400">{selected.name}</h3>
          <p className="text-gray-400 line-clamp-4">{selected.desc}</p>
          {selected.traits && (
            <p className="mt-2 text-gray-400"><span className="text-gray-300 font-medium">Traits: </span>{selected.traits}</p>
          )}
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
