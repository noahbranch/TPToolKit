import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useWizardStore } from '@/stores/wizardStore'
import { open5eApi } from '@/lib/open5e'
import { Button } from '@/components/ui/Button'

export function StepEquipment() {
  const { data: wizardData, update, nextStep, prevStep } = useWizardStore()
  const [selectedWeapons, setSelectedWeapons] = useState<string[]>(wizardData.equipment)
  const [armorClass, setArmorClass] = useState(wizardData.armorClass)

  const { data: weapons } = useQuery({ queryKey: ['open5e', 'weapons'], queryFn: open5eApi.getWeapons })
  const { data: armors } = useQuery({ queryKey: ['open5e', 'armor'], queryFn: open5eApi.getArmor })

  const toggleWeapon = (name: string) => {
    setSelectedWeapons((prev) =>
      prev.includes(name) ? prev.filter((w) => w !== name) : [...prev, name]
    )
  }

  const handleNext = () => {
    update({ equipment: selectedWeapons, armorClass })
    nextStep()
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Armor */}
      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-300">Armor (sets AC)</h3>
        <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
          {armors?.map((a) => {
            const ac = a.ac_base
            return (
              <button
                key={a.key}
                type="button"
                onClick={() => setArmorClass(ac)}
                className={`rounded-md border p-2 text-left text-xs transition-colors
                  ${armorClass === ac ? 'border-amber-500 bg-amber-950 text-amber-300' : 'border-gray-600 bg-gray-800 text-gray-400'}`}
              >
                <div className="font-medium text-gray-200">{a.name}</div>
                <div>AC {ac}{a.ac_add_dexmod ? ' + DEX' : ''} · {a.category}</div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Weapons */}
      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-300">Weapons (pick starting gear)</h3>
        <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
          {weapons?.map((w) => (
            <button
              key={w.key}
              type="button"
              onClick={() => toggleWeapon(w.name)}
              className={`rounded-md border p-2 text-left text-xs transition-colors
                ${selectedWeapons.includes(w.name) ? 'border-amber-500 bg-amber-950 text-amber-300' : 'border-gray-600 bg-gray-800 text-gray-400'}`}
            >
              <div className="font-medium text-gray-200">{w.name}</div>
              <div>{w.damage_dice} {w.damage_type} · {w.category}</div>
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-gray-500">{selectedWeapons.length} weapon(s) selected</p>
      </div>

      <div className="flex justify-between pt-2">
        <Button variant="ghost" onClick={prevStep}>← Back</Button>
        <Button onClick={handleNext}>Next →</Button>
      </div>
    </div>
  )
}
