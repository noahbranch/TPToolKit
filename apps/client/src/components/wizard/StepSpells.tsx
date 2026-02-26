import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useWizardStore } from '@/stores/wizardStore'
import { open5eApi } from '@/lib/open5e'
import { Button } from '@/components/ui/Button'

const SPELL_LEVEL_LABELS: Record<number, string> = {
  0: 'Cantrips', 1: '1st', 2: '2nd', 3: '3rd',
  4: '4th', 5: '5th', 6: '6th', 7: '7th', 8: '8th', 9: '9th',
}

export function StepSpells() {
  const { data: wizardData, update, nextStep, prevStep } = useWizardStore()
  const [selected, setSelected] = useState<string[]>(wizardData.spellsKnown)
  const [search, setSearch] = useState('')

  const { data: spells, isLoading } = useQuery({
    queryKey: ['open5e', 'spells', wizardData.class],
    queryFn: () => open5eApi.getSpellsByClass(wizardData.className),
    enabled: wizardData.isSpellcaster,
  })

  const toggle = (slug: string) =>
    setSelected((prev) => prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug])

  const filtered = spells?.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  )

  // Group by level
  const byLevel = filtered?.reduce((acc, spell) => {
    const lvl = spell.level_int ?? 0
    if (!acc[lvl]) acc[lvl] = []
    acc[lvl].push(spell)
    return acc
  }, {} as Record<number, typeof filtered>)

  if (!wizardData.isSpellcaster) {
    return (
      <div className="flex flex-col gap-4">
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-6 text-center text-gray-400">
          <div className="text-3xl mb-2">🗡️</div>
          <p>{wizardData.className || 'This class'} does not use spells.</p>
          <p className="text-sm mt-1 text-gray-500">Click Next to continue.</p>
        </div>
        <div className="flex justify-between">
          <Button variant="ghost" onClick={prevStep}>← Back</Button>
          <Button onClick={() => { update({ spellsKnown: [] }); nextStep() }}>Next →</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <input
        type="search"
        placeholder="Search spells…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="rounded-md border border-gray-600 bg-gray-800 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
      />

      <p className="text-xs text-gray-500">{selected.length} spell(s) selected · pick cantrips + level 1 spells for now</p>

      {isLoading ? (
        <div className="py-8 text-center text-gray-500">Loading spells…</div>
      ) : (
        <div className="flex flex-col gap-4 max-h-96 overflow-y-auto pr-1">
          {Object.entries(byLevel ?? {})
            .sort(([a], [b]) => Number(a) - Number(b))
            .slice(0, 2) // show cantrips + level 1 only for character creation
            .map(([lvl, lvlSpells]) => (
              <div key={lvl}>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-widest text-gray-500">
                  {SPELL_LEVEL_LABELS[Number(lvl)]}
                </h4>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {lvlSpells?.map((spell) => (
                    <button
                      key={spell.slug}
                      type="button"
                      onClick={() => toggle(spell.slug)}
                      className={`rounded-md border px-3 py-2 text-left text-xs transition-colors
                        ${selected.includes(spell.slug)
                          ? 'border-amber-500 bg-amber-950 text-amber-300'
                          : 'border-gray-600 bg-gray-800 text-gray-400 hover:border-gray-500'}`}
                    >
                      <span className="font-medium text-gray-200">{spell.name}</span>
                      <span className="ml-2 text-gray-500">{spell.casting_time} · {spell.range}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}

      <div className="flex justify-between pt-2">
        <Button variant="ghost" onClick={prevStep}>← Back</Button>
        <Button onClick={() => { update({ spellsKnown: selected }); nextStep() }}>Next →</Button>
      </div>
    </div>
  )
}
