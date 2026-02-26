import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useWizardStore } from '@/stores/wizardStore'
import { open5eApi, type Open5eClass } from '@/lib/open5e'
import { Button } from '@/components/ui/Button'

const SPELLCASTING_CLASSES = new Set([
  'bard', 'cleric', 'druid', 'paladin', 'ranger',
  'sorcerer', 'warlock', 'wizard',
])

export function StepClass() {
  const { data: wizardData, update, nextStep, prevStep } = useWizardStore()
  const [selected, setSelected] = useState<Open5eClass | null>(null)
  const [error, setError] = useState('')

  const { data: classes, isLoading } = useQuery({
    queryKey: ['open5e', 'classes'],
    queryFn: open5eApi.getClasses,
  })

  const handleNext = () => {
    if (!selected) { setError('Please select a class'); return }
    const isSpellcaster = SPELLCASTING_CLASSES.has(selected.slug)
    const conMod = Math.floor((wizardData.constitution - 10) / 2)
    update({
      class: selected.slug,
      className: selected.name,
      hitDie: selected.hit_die,
      isSpellcaster,
      maxHp: selected.hit_die + conMod,
    })
    nextStep()
  }

  return (
    <div className="flex flex-col gap-4">
      {isLoading ? (
        <div className="flex items-center justify-center py-12 text-gray-500">Loading classes…</div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {classes?.map((cls) => (
            <button
              key={cls.slug}
              type="button"
              onClick={() => { setSelected(cls); setError('') }}
              className={`rounded-lg border p-3 text-left transition-colors
                ${selected?.slug === cls.slug
                  ? 'border-amber-500 bg-amber-950 text-amber-300'
                  : 'border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-400'}`}
            >
              <div className="font-medium">{cls.name}</div>
              <div className="mt-0.5 text-xs text-gray-500">d{cls.hit_die} hit die</div>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4 text-sm">
          <h3 className="mb-1 font-semibold text-amber-400">{selected.name}</h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div><span className="text-gray-400">Hit Die:</span> <span className="text-gray-200">d{selected.hit_die}</span></div>
            <div><span className="text-gray-400">Armor:</span> <span className="text-gray-200">{selected.prof_armor || 'None'}</span></div>
            <div><span className="text-gray-400">Weapons:</span> <span className="text-gray-200">{selected.prof_weapons}</span></div>
            {selected.spellcasting_ability && (
              <div><span className="text-gray-400">Spellcasting:</span> <span className="text-gray-200">{selected.spellcasting_ability}</span></div>
            )}
          </div>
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
