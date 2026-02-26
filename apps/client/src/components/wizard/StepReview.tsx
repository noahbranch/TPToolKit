import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWizardStore } from '@/stores/wizardStore'
import { api } from '@/lib/api'
import {
  ABILITY_SCORES, ABILITY_SCORE_LABELS, ABILITY_SCORE_ABBREVIATIONS,
  formatModifier, getProficiencyBonus,
} from '@tptoolkit/shared'
import { Button } from '@/components/ui/Button'

export function StepReview() {
  const navigate = useNavigate()
  const { data, prevStep, reset } = useWizardStore()
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const profBonus = getProficiencyBonus(1)

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      const payload = {
        name: data.name,
        race: data.race || data.raceName,
        class: data.class || data.className,
        background: data.background || data.backgroundName,
        strength: data.strength, dexterity: data.dexterity,
        constitution: data.constitution, intelligence: data.intelligence,
        wisdom: data.wisdom, charisma: data.charisma,
        maxHp: data.maxHp, armorClass: data.armorClass, speed: data.speed,
      }
      const res = await api.post('/characters', payload)
      reset()
      navigate(`/characters/${res.data.id}`)
    } catch (err: any) {
      setError(err?.response?.data?.error ?? 'Failed to save character')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Character header */}
      <div className="rounded-lg border border-amber-800 bg-amber-950/30 p-4 text-center">
        <h2 className="text-2xl font-bold text-amber-400">{data.name || '—'}</h2>
        <p className="text-sm text-gray-400 mt-1">
          Level 1 · {data.raceName} {data.className} · {data.backgroundName}
        </p>
        <p className="text-xs text-gray-500 mt-0.5">{data.alignment}</p>
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-3 gap-2 text-center text-sm">
        <Stat label="HP" value={data.maxHp} />
        <Stat label="AC" value={data.armorClass} />
        <Stat label="Speed" value={`${data.speed} ft`} />
        <Stat label="Hit Die" value={`d${data.hitDie}`} />
        <Stat label="Prof Bonus" value={`+${profBonus}`} />
        <Stat label="Spells" value={data.spellsKnown.length} />
      </div>

      {/* Ability scores */}
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-gray-500">Ability Scores</h3>
        <div className="grid grid-cols-6 gap-1.5">
          {ABILITY_SCORES.map((a) => (
            <div key={a} className="rounded-md border border-gray-700 bg-gray-800 p-2 text-center">
              <div className="text-xs text-gray-500">{ABILITY_SCORE_ABBREVIATIONS[a]}</div>
              <div className="text-lg font-bold text-gray-100">{data[a]}</div>
              <div className="text-xs text-amber-400">{formatModifier(data[a])}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Equipment */}
      {data.equipment.length > 0 && (
        <div>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-widest text-gray-500">Starting Equipment</h3>
          <div className="flex flex-wrap gap-1.5">
            {data.equipment.map((item) => (
              <span key={item} className="rounded bg-gray-700 px-2 py-0.5 text-xs text-gray-300">{item}</span>
            ))}
          </div>
        </div>
      )}

      {error && (
        <p className="rounded-md bg-red-950 px-3 py-2 text-sm text-red-400">{error}</p>
      )}

      <div className="flex justify-between pt-2">
        <Button variant="ghost" onClick={prevStep}>← Back</Button>
        <Button onClick={handleSave} loading={saving} size="lg">
          ⚔️ Create Character
        </Button>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-md border border-gray-700 bg-gray-800 py-2">
      <div className="text-lg font-bold text-gray-100">{value}</div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  )
}
