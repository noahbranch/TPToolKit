import { useState } from 'react'
import { useWizardStore } from '@/stores/wizardStore'
import {
  ABILITY_SCORES, ABILITY_SCORE_ABBREVIATIONS, STANDARD_ARRAY,
  POINT_BUY_COSTS, POINT_BUY_BUDGET, getModifier, formatModifier,
  type AbilityScore,
} from '@tptoolkit/shared'
import { Button } from '@/components/ui/Button'

type Method = 'standard' | 'pointbuy' | 'manual'
type Scores = Record<AbilityScore, number>

const DEFAULT_SCORES: Scores = {
  strength: 10, dexterity: 10, constitution: 10,
  intelligence: 10, wisdom: 10, charisma: 10,
}

function calcPointBuyCost(scores: Scores): number {
  return Object.values(scores).reduce((sum, v) => sum + (POINT_BUY_COSTS[v] ?? 0), 0)
}

export function StepAbilityScores() {
  const { data: wizardData, update, nextStep, prevStep } = useWizardStore()
  const [method, setMethod] = useState<Method>('standard')
  const [scores, setScores] = useState<Scores>({
    strength: wizardData.strength, dexterity: wizardData.dexterity,
    constitution: wizardData.constitution, intelligence: wizardData.intelligence,
    wisdom: wizardData.wisdom, charisma: wizardData.charisma,
  })
  // Standard array assignment: which ability gets which slot
  const [stdAssign, setStdAssign] = useState<Record<AbilityScore, number | null>>(
    ABILITY_SCORES.reduce((acc, a) => ({ ...acc, [a]: null }), {} as any)
  )
  const [stdPool, setStdPool] = useState<number[]>([...STANDARD_ARRAY])

  const conMod = getModifier(scores.constitution)
  const pointsSpent = calcPointBuyCost(scores)
  const pointsLeft = POINT_BUY_BUDGET - pointsSpent

  const assignStd = (ability: AbilityScore, value: number) => {
    const prev = stdAssign[ability]
    const newPool = stdPool.filter((v) => v !== value)
    if (prev !== null) newPool.push(prev)
    setStdPool(newPool.sort((a, b) => b - a))
    setStdAssign((s) => ({ ...s, [ability]: value }))
    setScores((s) => ({ ...s, [ability]: value }))
  }

  const handleNext = () => {
    const conMod = getModifier(scores.constitution)
    update({
      ...scores,
      maxHp: wizardData.hitDie + conMod,
    })
    nextStep()
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Method selector */}
      <div className="flex gap-2">
        {(['standard', 'pointbuy', 'manual'] as Method[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMethod(m)}
            className={`flex-1 rounded-md border px-3 py-2 text-xs font-medium capitalize transition-colors
              ${method === m ? 'border-amber-500 bg-amber-950 text-amber-300' : 'border-gray-600 bg-gray-800 text-gray-400'}`}
          >
            {m === 'standard' ? 'Standard Array' : m === 'pointbuy' ? 'Point Buy' : 'Manual'}
          </button>
        ))}
      </div>

      {/* Point buy budget indicator */}
      {method === 'pointbuy' && (
        <div className={`text-center text-sm font-medium ${pointsLeft < 0 ? 'text-red-400' : 'text-amber-400'}`}>
          Points remaining: {pointsLeft} / {POINT_BUY_BUDGET}
        </div>
      )}

      {/* Standard array pool */}
      {method === 'standard' && (
        <div className="flex gap-2 flex-wrap">
          <span className="text-xs text-gray-500 self-center">Available:</span>
          {stdPool.map((v, i) => (
            <span key={i} className="rounded bg-gray-700 px-2 py-1 text-sm font-mono text-amber-300">{v}</span>
          ))}
        </div>
      )}

      {/* Score rows */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {ABILITY_SCORES.map((ability) => {
          const score = scores[ability]
          const mod = getModifier(score)
          return (
            <div key={ability} className="rounded-lg border border-gray-700 bg-gray-800 p-3">
              <div className="mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                {ABILITY_SCORE_ABBREVIATIONS[ability]}
              </div>

              {method === 'standard' ? (
                <select
                  value={stdAssign[ability] ?? ''}
                  onChange={(e) => assignStd(ability, Number(e.target.value))}
                  className="w-full rounded bg-gray-700 px-2 py-1 text-sm text-gray-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
                >
                  <option value="">—</option>
                  {stdPool.map((v) => <option key={v} value={v}>{v}</option>)}
                  {stdAssign[ability] !== null && <option value={stdAssign[ability]!}>{stdAssign[ability]}</option>}
                </select>
              ) : (
                <div className="flex items-center gap-1">
                  {method === 'pointbuy' && (
                    <button
                      type="button"
                      onClick={() => setScores((s) => ({ ...s, [ability]: Math.max(8, s[ability] - 1) }))}
                      className="rounded bg-gray-700 px-1.5 text-gray-300 hover:bg-gray-600"
                    >−</button>
                  )}
                  <input
                    type="number"
                    min={method === 'pointbuy' ? 8 : 1}
                    max={method === 'pointbuy' ? 15 : 20}
                    value={score}
                    readOnly={method === 'pointbuy'}
                    onChange={(e) => method === 'manual' && setScores((s) => ({ ...s, [ability]: Number(e.target.value) }))}
                    className="w-12 rounded bg-gray-700 px-1 py-1 text-center text-sm font-mono text-gray-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  {method === 'pointbuy' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (pointsLeft <= 0) return
                        const next = Math.min(15, scores[ability] + 1)
                        if ((POINT_BUY_COSTS[next] ?? 99) - (POINT_BUY_COSTS[scores[ability]] ?? 0) <= pointsLeft) {
                          setScores((s) => ({ ...s, [ability]: next }))
                        }
                      }}
                      className="rounded bg-gray-700 px-1.5 text-gray-300 hover:bg-gray-600"
                    >+</button>
                  )}
                </div>
              )}

              <div className="mt-1.5 text-center text-lg font-bold text-amber-400">
                {formatModifier(score)}
              </div>
            </div>
          )
        })}
      </div>

      <p className="text-xs text-gray-500 text-center">
        Max HP at level 1: {wizardData.hitDie} (hit die) + {conMod >= 0 ? '+' : ''}{conMod} (CON) = <span className="text-amber-400 font-medium">{wizardData.hitDie + conMod}</span>
      </p>

      <div className="flex justify-between pt-2">
        <Button variant="ghost" onClick={prevStep}>← Back</Button>
        <Button onClick={handleNext}>Next →</Button>
      </div>
    </div>
  )
}
