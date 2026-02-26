import { useState, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import {
  ABILITY_SCORES,
  ABILITY_SCORE_LABELS,
  ABILITY_SCORE_ABBREVIATIONS,
  SKILL_ABILITY_MAP,
  SKILL_LABELS,
  getModifier,
  formatModifier,
  getProficiencyBonus,
} from '@tptoolkit/shared'
import type { AbilityScore, SkillName, SpellSlots, Currency, InventoryItem } from '@tptoolkit/shared'

// ─── API types ────────────────────────────────────────────────────────────────

interface Character {
  id: string
  name: string
  level: number
  xp: number
  race: string
  class: string
  subclass?: string | null
  background: string
  strength: number
  dexterity: number
  constitution: number
  intelligence: number
  wisdom: number
  charisma: number
  maxHp: number
  currentHp: number
  tempHp: number
  armorClass: number
  speed: number
  hitDiceRemaining: number
  spellSlotsUsed: SpellSlots
  equipment: InventoryItem[]
  currency: Currency
  spellsKnown: SpellEntry[]
  features: FeatureEntry[]
  conditions: string[]
  notes: string
  createdAt: string
  updatedAt: string
}

interface SpellEntry {
  name: string
  level: number
  school?: string
  castingTime?: string
  range?: string
  duration?: string
  description?: string
  prepared?: boolean
}

interface FeatureEntry {
  name: string
  source: string
  description: string
}

// ─── Tab definitions ──────────────────────────────────────────────────────────

const TABS = ['Stats', 'Combat', 'Spells', 'Gear', 'Notes'] as const
type Tab = (typeof TABS)[number]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getAbilityScore(char: Character, ability: AbilityScore): number {
  return char[ability as keyof Character] as number
}

const SAVING_THROW_PROFICIENCY_BY_CLASS: Record<string, AbilityScore[]> = {
  barbarian: ['strength', 'constitution'],
  bard: ['dexterity', 'charisma'],
  cleric: ['wisdom', 'charisma'],
  druid: ['intelligence', 'wisdom'],
  fighter: ['strength', 'constitution'],
  monk: ['strength', 'dexterity'],
  paladin: ['wisdom', 'charisma'],
  ranger: ['strength', 'dexterity'],
  rogue: ['dexterity', 'intelligence'],
  sorcerer: ['constitution', 'charisma'],
  warlock: ['wisdom', 'charisma'],
  wizard: ['intelligence', 'wisdom'],
}

function getSavingThrowProficiencies(charClass: string): AbilityScore[] {
  return SAVING_THROW_PROFICIENCY_BY_CLASS[charClass.toLowerCase()] ?? []
}

const SPELL_SLOT_MAX_BY_LEVEL: Record<number, number[]> = {
  // index 0 = spell level 1, index 8 = spell level 9
  1:  [2, 0, 0, 0, 0, 0, 0, 0, 0],
  2:  [3, 0, 0, 0, 0, 0, 0, 0, 0],
  3:  [4, 2, 0, 0, 0, 0, 0, 0, 0],
  4:  [4, 3, 0, 0, 0, 0, 0, 0, 0],
  5:  [4, 3, 2, 0, 0, 0, 0, 0, 0],
  6:  [4, 3, 3, 0, 0, 0, 0, 0, 0],
  7:  [4, 3, 3, 1, 0, 0, 0, 0, 0],
  8:  [4, 3, 3, 2, 0, 0, 0, 0, 0],
  9:  [4, 3, 3, 3, 1, 0, 0, 0, 0],
  10: [4, 3, 3, 3, 2, 0, 0, 0, 0],
  11: [4, 3, 3, 3, 2, 1, 0, 0, 0],
  12: [4, 3, 3, 3, 2, 1, 0, 0, 0],
  13: [4, 3, 3, 3, 2, 1, 1, 0, 0],
  14: [4, 3, 3, 3, 2, 1, 1, 0, 0],
  15: [4, 3, 3, 3, 2, 1, 1, 1, 0],
  16: [4, 3, 3, 3, 2, 1, 1, 1, 0],
  17: [4, 3, 3, 3, 2, 1, 1, 1, 1],
  18: [4, 3, 3, 3, 3, 1, 1, 1, 1],
  19: [4, 3, 3, 3, 3, 2, 1, 1, 1],
  20: [4, 3, 3, 3, 3, 2, 2, 1, 1],
}

const SPELLCASTING_CLASSES = new Set([
  'bard', 'cleric', 'druid', 'paladin', 'ranger', 'sorcerer', 'warlock', 'wizard',
])

function isSpellcaster(charClass: string) {
  return SPELLCASTING_CLASSES.has(charClass.toLowerCase())
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function AbilityBox({
  label,
  abbr,
  score,
}: {
  label: string
  abbr: string
  score: number
}) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-gray-700 bg-gray-800 px-2 py-3 text-center">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{abbr}</span>
      <span className="mt-1 text-2xl font-bold text-gray-100">{score}</span>
      <span className="mt-0.5 text-sm font-medium text-amber-400">{formatModifier(getModifier(score))}</span>
      <span className="mt-0.5 text-[9px] text-gray-500 hidden md:block">{label}</span>
    </div>
  )
}

function StatBadge({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-gray-700 bg-gray-800 px-4 py-3">
      <span className="text-xl font-bold text-gray-100">{value}</span>
      <span className="mt-0.5 text-[10px] uppercase tracking-wider text-gray-400">{label}</span>
    </div>
  )
}

function ProficiencyDot({ proficient }: { proficient: boolean }) {
  return (
    <span
      className={`inline-block h-3 w-3 rounded-full border-2 ${
        proficient
          ? 'border-amber-400 bg-amber-400'
          : 'border-gray-600 bg-transparent'
      }`}
    />
  )
}

// ─── HP Modal ─────────────────────────────────────────────────────────────────

function HpModal({
  current,
  max,
  temp,
  onClose,
  onSubmit,
}: {
  current: number
  max: number
  temp: number
  onClose: () => void
  onSubmit: (delta: number, isTemp?: boolean) => void
}) {
  const [mode, setMode] = useState<'damage' | 'heal' | 'temp'>('damage')
  const [amount, setAmount] = useState('')

  const apply = () => {
    const n = parseInt(amount, 10)
    if (isNaN(n) || n <= 0) return
    if (mode === 'damage') onSubmit(-n)
    else if (mode === 'heal') onSubmit(n)
    else onSubmit(n, true)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-xs rounded-xl border border-gray-700 bg-gray-900 p-6 shadow-xl">
        <h3 className="mb-4 text-lg font-bold text-gray-100">Update HP</h3>
        <div className="mb-4 text-center">
          <span className="text-4xl font-bold text-gray-100">{current}</span>
          <span className="text-gray-500"> / {max}</span>
          {temp > 0 && <span className="ml-2 text-sm text-blue-400">(+{temp} temp)</span>}
        </div>

        <div className="mb-4 flex gap-2">
          {(['damage', 'heal', 'temp'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold capitalize transition-colors ${
                mode === m
                  ? m === 'damage'
                    ? 'bg-red-600 text-white'
                    : m === 'heal'
                    ? 'bg-green-600 text-white'
                    : 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {m === 'temp' ? 'Temp HP' : m}
            </button>
          ))}
        </div>

        <input
          type="number"
          min="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && apply()}
          placeholder="Amount"
          className="mb-4 w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-center text-xl text-gray-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
          autoFocus
        />

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-gray-700 py-2 text-sm text-gray-400 hover:bg-gray-800"
          >
            Cancel
          </button>
          <button
            onClick={apply}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold text-white transition-colors ${
              mode === 'damage'
                ? 'bg-red-600 hover:bg-red-700'
                : mode === 'heal'
                ? 'bg-green-600 hover:bg-green-700'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Inline editable field ────────────────────────────────────────────────────

function InlineEdit({
  value,
  onSave,
  className = '',
  inputClassName = '',
  type = 'text',
}: {
  value: string | number
  onSave: (v: string) => void
  className?: string
  inputClassName?: string
  type?: string
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(String(value))
  const inputRef = useRef<HTMLInputElement>(null)

  const commit = () => {
    setEditing(false)
    if (draft !== String(value)) onSave(draft)
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        type={type}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit()
          if (e.key === 'Escape') { setDraft(String(value)); setEditing(false) }
        }}
        className={`rounded border border-amber-500 bg-gray-800 px-1 py-0.5 text-gray-100 focus:outline-none ${inputClassName}`}
        autoFocus
      />
    )
  }

  return (
    <span
      className={`cursor-pointer rounded px-1 py-0.5 hover:bg-gray-800 ${className}`}
      onClick={() => { setDraft(String(value)); setEditing(true) }}
      title="Click to edit"
    >
      {value}
    </span>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function CharacterSheetPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [tab, setTab] = useState<Tab>('Stats')
  const [hpModalOpen, setHpModalOpen] = useState(false)

  // ── Fetch ─────────────────────────────────────────────────────────────────
  const { data: char, isLoading, error } = useQuery<Character>({
    queryKey: ['character', id],
    queryFn: () => api.get(`/characters/${id}`).then((r) => r.data),
    enabled: !!id,
  })

  // ── Mutations ─────────────────────────────────────────────────────────────
  const updateMutation = useMutation({
    mutationFn: (patch: Partial<Character>) =>
      api.put(`/characters/${id}`, patch).then((r) => r.data),
    onSuccess: (updated: Character) => {
      qc.setQueryData(['character', id], updated)
    },
  })

  const hpMutation = useMutation({
    mutationFn: (payload: { currentHp: number; tempHp?: number }) =>
      api.patch(`/characters/${id}/hp`, payload).then((r) => r.data),
    onSuccess: (updated: { id: string; currentHp: number; tempHp: number; maxHp: number }) => {
      qc.setQueryData(['character', id], (old: Character | undefined) =>
        old ? { ...old, currentHp: updated.currentHp, tempHp: updated.tempHp } : old
      )
    },
  })

  // ── HP helpers ────────────────────────────────────────────────────────────
  const applyHpDelta = (delta: number, isTemp = false) => {
    if (!char) return
    if (isTemp) {
      const newTemp = Math.max(0, char.tempHp + delta)
      hpMutation.mutate({ currentHp: char.currentHp, tempHp: newTemp })
    } else {
      const newHp = Math.min(Math.max(char.currentHp + delta, 0), char.maxHp)
      hpMutation.mutate({ currentHp: newHp, tempHp: char.tempHp })
    }
    setHpModalOpen(false)
  }

  // ── Rest helpers ──────────────────────────────────────────────────────────
  const shortRest = () => {
    if (!char) return
    // Regain hit dice / half HP for simplicity
    const regain = Math.max(1, Math.floor(char.maxHp / 4))
    const newHp = Math.min(char.currentHp + regain, char.maxHp)
    hpMutation.mutate({ currentHp: newHp })
  }

  const longRest = () => {
    if (!char) return
    hpMutation.mutate({ currentHp: char.maxHp, tempHp: 0 })
    // Clear spell slots
    updateMutation.mutate({ spellSlotsUsed: {} } as Partial<Character>)
  }

  // ── Field update helper ───────────────────────────────────────────────────
  const updateField = (field: keyof Character, raw: string) => {
    if (!char) return
    const numFields = [
      'level', 'xp', 'strength', 'dexterity', 'constitution',
      'intelligence', 'wisdom', 'charisma', 'maxHp', 'currentHp',
      'tempHp', 'armorClass', 'speed', 'hitDiceRemaining',
    ]
    const value = numFields.includes(field) ? parseInt(raw, 10) || 0 : raw
    updateMutation.mutate({ [field]: value } as Partial<Character>)
  }

  // ── Loading / error states ────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-950">
        <div className="text-center">
          <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
          <p className="text-gray-400">Loading character…</p>
        </div>
      </div>
    )
  }

  if (error || !char) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-950 p-8">
        <p className="text-red-400">Character not found.</p>
        <Link to="/dashboard" className="text-amber-400 underline">Back to dashboard</Link>
      </div>
    )
  }

  const profBonus = getProficiencyBonus(char.level)
  const savingThrowProfs = getSavingThrowProficiencies(char.class)
  const hpPct = char.maxHp > 0 ? (char.currentHp / char.maxHp) * 100 : 0
  const initiative = getModifier(char.dexterity)
  const spellcaster = isSpellcaster(char.class)
  const slotMaxes = SPELL_SLOT_MAX_BY_LEVEL[Math.min(char.level, 20)] ?? Array(9).fill(0)

  return (
    <div className="min-h-screen bg-gray-950">
      {hpModalOpen && (
        <HpModal
          current={char.currentHp}
          max={char.maxHp}
          temp={char.tempHp}
          onClose={() => setHpModalOpen(false)}
          onSubmit={applyHpDelta}
        />
      )}

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div className="border-b border-gray-800 bg-gray-900 px-4 py-4">
        <div className="mx-auto max-w-5xl">
          {/* Back + name row */}
          <div className="mb-2 flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="text-gray-500 hover:text-gray-300 transition-colors"
              aria-label="Back"
            >
              ← 
            </button>
            <h1 className="text-xl font-bold text-gray-100">
              <InlineEdit value={char.name} onSave={(v) => updateField('name', v)} className="text-gray-100" />
            </h1>
            {updateMutation.isPending && (
              <span className="ml-auto text-xs text-gray-500 animate-pulse">Saving…</span>
            )}
          </div>

          {/* Class / race / background pills */}
          <div className="mb-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-amber-900/40 px-2.5 py-1 text-amber-300">
              {char.class}{char.subclass ? ` (${char.subclass})` : ''}
            </span>
            <span className="rounded-full bg-gray-800 px-2.5 py-1 text-gray-300">{char.race}</span>
            <span className="rounded-full bg-gray-800 px-2.5 py-1 text-gray-300">{char.background}</span>
          </div>

          {/* Level / XP bar */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-gray-400">Level</span>
              <span className="rounded bg-amber-500 px-2 py-0.5 text-sm font-bold text-gray-900">
                <InlineEdit
                  value={char.level}
                  onSave={(v) => updateField('level', v)}
                  type="number"
                  inputClassName="w-10"
                />
              </span>
            </div>
            <div className="text-xs text-gray-500">Prof +{profBonus}</div>
          </div>
        </div>
      </div>

      {/* ── Tab bar ─────────────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-10 flex border-b border-gray-800 bg-gray-900/95 backdrop-blur-sm">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              tab === t
                ? 'border-b-2 border-amber-400 text-amber-400'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* ── Tab content ─────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-5xl px-4 py-6">

        {/* ══ STATS TAB ══════════════════════════════════════════════════════ */}
        {tab === 'Stats' && (
          <div className="space-y-6">
            {/* Ability scores 3×2 grid */}
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Ability Scores
              </h2>
              <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
                {ABILITY_SCORES.map((ability) => (
                  <AbilityBox
                    key={ability}
                    label={ABILITY_SCORE_LABELS[ability]}
                    abbr={ABILITY_SCORE_ABBREVIATIONS[ability]}
                    score={getAbilityScore(char, ability)}
                  />
                ))}
              </div>
            </section>

            {/* Saving throws */}
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Saving Throws
              </h2>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                {ABILITY_SCORES.map((ability) => {
                  const prof = savingThrowProfs.includes(ability)
                  const mod = getModifier(getAbilityScore(char, ability)) + (prof ? profBonus : 0)
                  return (
                    <div key={ability} className="flex items-center gap-2 rounded-lg bg-gray-800/50 px-3 py-2">
                      <ProficiencyDot proficient={prof} />
                      <span className="flex-1 text-sm text-gray-300">{ABILITY_SCORE_LABELS[ability]}</span>
                      <span className="text-sm font-semibold text-amber-400">{formatModifier(mod)}</span>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* Skills */}
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Skills
              </h2>
              <div className="grid grid-cols-1 gap-1.5 md:grid-cols-2">
                {(Object.keys(SKILL_ABILITY_MAP) as SkillName[]).sort().map((skill) => {
                  const ability = SKILL_ABILITY_MAP[skill]
                  const abilityMod = getModifier(getAbilityScore(char, ability))
                  // We don't track individual skill proficiencies yet — show base mod
                  // TODO Phase 2+: persist skillProficiencies JSON on character
                  return (
                    <div key={skill} className="flex items-center gap-2 rounded-md px-3 py-1.5 hover:bg-gray-800/50">
                      <ProficiencyDot proficient={false} />
                      <span className="flex-1 text-sm text-gray-300">{SKILL_LABELS[skill]}</span>
                      <span className="text-xs text-gray-500 mr-2">
                        {ABILITY_SCORE_ABBREVIATIONS[ability]}
                      </span>
                      <span className="w-8 text-right text-sm font-semibold text-amber-400">
                        {formatModifier(abilityMod)}
                      </span>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* Features & Traits */}
            {char.features.length > 0 && (
              <section>
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Features &amp; Traits
                </h2>
                <div className="space-y-2">
                  {char.features.map((f, i) => (
                    <details key={i} className="rounded-lg border border-gray-700 bg-gray-800/50">
                      <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium text-gray-200">
                        {f.name}
                        <span className="ml-2 text-xs text-gray-500">{f.source}</span>
                      </summary>
                      <p className="px-4 pb-3 pt-0 text-sm text-gray-400">{f.description}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ══ COMBAT TAB ═════════════════════════════════════════════════════ */}
        {tab === 'Combat' && (
          <div className="space-y-6">
            {/* HP section */}
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Hit Points
              </h2>

              {/* HP bar */}
              <div className="mb-3 overflow-hidden rounded-full bg-gray-800 h-4">
                <div
                  className={`h-4 rounded-full transition-all duration-500 ${
                    hpPct > 50 ? 'bg-green-500' : hpPct > 25 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${hpPct}%` }}
                />
              </div>

              <div className="flex items-baseline justify-center gap-2 mb-4">
                <span className={`text-5xl font-bold ${
                  hpPct > 50 ? 'text-green-400' : hpPct > 25 ? 'text-yellow-400' : 'text-red-400'
                }`}>
                  {char.currentHp}
                </span>
                <span className="text-2xl text-gray-500">/ {char.maxHp}</span>
                {char.tempHp > 0 && (
                  <span className="ml-1 rounded-full bg-blue-900/50 px-2 py-0.5 text-sm text-blue-300">
                    +{char.tempHp} temp
                  </span>
                )}
              </div>

              {/* HP action buttons */}
              <div className="grid grid-cols-2 gap-3 mb-3">
                <button
                  onClick={() => setHpModalOpen(true)}
                  className="rounded-xl bg-red-600/80 py-3 text-sm font-semibold text-white hover:bg-red-600 active:scale-95 transition-all"
                >
                  ⚔️ Damage / Heal
                </button>
                <button
                  onClick={() => setHpModalOpen(true)}
                  className="rounded-xl bg-blue-600/80 py-3 text-sm font-semibold text-white hover:bg-blue-600 active:scale-95 transition-all"
                >
                  ✨ Temp HP
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={shortRest}
                  disabled={hpMutation.isPending}
                  className="rounded-xl border border-gray-700 bg-gray-800 py-3 text-sm font-semibold text-gray-300 hover:bg-gray-700 active:scale-95 transition-all disabled:opacity-50"
                >
                  🌙 Short Rest
                </button>
                <button
                  onClick={longRest}
                  disabled={hpMutation.isPending || updateMutation.isPending}
                  className="rounded-xl border border-amber-700 bg-amber-900/30 py-3 text-sm font-semibold text-amber-300 hover:bg-amber-900/50 active:scale-95 transition-all disabled:opacity-50"
                >
                  ☀️ Long Rest
                </button>
              </div>
            </section>

            {/* Combat stats row */}
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Combat Stats
              </h2>
              <div className="grid grid-cols-3 gap-3">
                <StatBadge label="Armor Class" value={char.armorClass} />
                <StatBadge
                  label="Initiative"
                  value={initiative >= 0 ? `+${initiative}` : initiative}
                />
                <StatBadge label="Speed" value={`${char.speed} ft`} />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <StatBadge label="Hit Dice" value={`${char.hitDiceRemaining}d? remaining`} />
                <StatBadge label="Prof. Bonus" value={`+${profBonus}`} />
              </div>
            </section>

            {/* Conditions */}
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Conditions
              </h2>
              {char.conditions.length === 0 ? (
                <p className="rounded-lg border border-dashed border-gray-800 p-4 text-center text-sm text-gray-600">
                  No active conditions
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {char.conditions.map((c) => (
                    <span
                      key={c}
                      className="flex items-center gap-1 rounded-full bg-red-900/40 px-3 py-1 text-sm text-red-300"
                    >
                      {c}
                      <button
                        onClick={() =>
                          updateMutation.mutate({
                            conditions: char.conditions.filter((x) => x !== c),
                          } as Partial<Character>)
                        }
                        className="ml-1 text-red-500 hover:text-red-300"
                        aria-label={`Remove ${c}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ══ SPELLS TAB ═════════════════════════════════════════════════════ */}
        {tab === 'Spells' && (
          <div className="space-y-6">
            {!spellcaster ? (
              <div className="rounded-xl border border-dashed border-gray-800 p-8 text-center">
                <p className="text-2xl mb-2">🚫</p>
                <p className="text-gray-400">
                  {char.class} does not use spell slots.
                </p>
              </div>
            ) : (
              <>
                {/* Spell slots tracker */}
                <section>
                  <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Spell Slots
                  </h2>
                  <div className="space-y-2">
                    {slotMaxes.map((max, idx) => {
                      if (max === 0) return null
                      const slotKey = String(idx + 1)
                      const used = (char.spellSlotsUsed[slotKey]?.used ?? 0)
                      const remaining = max - used
                      return (
                        <div key={idx} className="flex items-center gap-3">
                          <span className="w-16 text-sm text-gray-400">Level {idx + 1}</span>
                          <div className="flex gap-1.5">
                            {Array.from({ length: max }).map((_, i) => (
                              <button
                                key={i}
                                onClick={() => {
                                  const newUsed = i < remaining ? used + 1 : Math.max(0, used - 1)
                                  updateMutation.mutate({
                                    spellSlotsUsed: {
                                      ...char.spellSlotsUsed,
                                      [slotKey]: { max, used: newUsed },
                                    },
                                  } as Partial<Character>)
                                }}
                                className={`h-6 w-6 rounded-full border-2 transition-colors ${
                                  i < remaining
                                    ? 'border-violet-400 bg-violet-400 hover:bg-violet-300'
                                    : 'border-gray-600 bg-gray-800 hover:border-gray-500'
                                }`}
                                title={i < remaining ? 'Expend slot' : 'Restore slot'}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-gray-500">
                            {remaining}/{max}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </section>

                {/* Spells known */}
                <section>
                  <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Spells Known
                  </h2>
                  {char.spellsKnown.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-gray-800 p-4 text-center text-sm text-gray-600">
                      No spells recorded
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {[...char.spellsKnown]
                        .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name))
                        .map((spell, i) => (
                          <details key={i} className="rounded-lg border border-gray-700 bg-gray-800/50">
                            <summary className="flex cursor-pointer select-none items-center gap-2 px-3 py-2.5">
                              <span className={`rounded px-1.5 py-0.5 text-xs font-bold ${
                                spell.level === 0 ? 'bg-gray-700 text-gray-300' : 'bg-violet-900/60 text-violet-300'
                              }`}>
                                {spell.level === 0 ? 'C' : spell.level}
                              </span>
                              <span className="flex-1 text-sm text-gray-200">{spell.name}</span>
                              {spell.school && (
                                <span className="text-xs text-gray-500 capitalize">{spell.school}</span>
                              )}
                            </summary>
                            {spell.description && (
                              <div className="px-3 pb-3 pt-0 text-xs text-gray-400 space-y-1">
                                {spell.castingTime && <p><span className="text-gray-500">Cast:</span> {spell.castingTime}</p>}
                                {spell.range && <p><span className="text-gray-500">Range:</span> {spell.range}</p>}
                                {spell.duration && <p><span className="text-gray-500">Duration:</span> {spell.duration}</p>}
                                <p className="pt-1">{spell.description}</p>
                              </div>
                            )}
                          </details>
                        ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        )}

        {/* ══ GEAR TAB ═══════════════════════════════════════════════════════ */}
        {tab === 'Gear' && (
          <div className="space-y-6">
            {/* Currency */}
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Currency
              </h2>
              <div className="grid grid-cols-5 gap-2">
                {(
                  [
                    { key: 'pp', label: 'Platinum', color: 'text-purple-300' },
                    { key: 'gp', label: 'Gold', color: 'text-amber-300' },
                    { key: 'ep', label: 'Electrum', color: 'text-blue-300' },
                    { key: 'sp', label: 'Silver', color: 'text-gray-300' },
                    { key: 'cp', label: 'Copper', color: 'text-orange-300' },
                  ] as const
                ).map(({ key, label, color }) => (
                  <div
                    key={key}
                    className="flex flex-col items-center rounded-lg border border-gray-700 bg-gray-800 px-1 py-3"
                  >
                    <span className={`text-xl font-bold ${color}`}>
                      <InlineEdit
                        value={char.currency[key]}
                        onSave={(v) =>
                          updateMutation.mutate({
                            currency: { ...char.currency, [key]: parseInt(v, 10) || 0 },
                          } as Partial<Character>)
                        }
                        type="number"
                        inputClassName="w-12"
                      />
                    </span>
                    <span className="mt-0.5 text-[9px] uppercase tracking-wide text-gray-500">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Equipment list */}
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Equipment
              </h2>
              {char.equipment.length === 0 ? (
                <p className="rounded-lg border border-dashed border-gray-800 p-4 text-center text-sm text-gray-600">
                  No equipment recorded
                </p>
              ) : (
                <div className="space-y-1.5">
                  {char.equipment.map((item, i) => (
                    <div
                      key={item.id ?? i}
                      className="flex items-center gap-3 rounded-lg border border-gray-700 bg-gray-800/50 px-3 py-2.5"
                    >
                      {item.equipped !== undefined && (
                        <button
                          onClick={() => {
                            const updated = char.equipment.map((e, j) =>
                              j === i ? { ...e, equipped: !e.equipped } : e
                            )
                            updateMutation.mutate({ equipment: updated } as Partial<Character>)
                          }}
                          title={item.equipped ? 'Unequip' : 'Equip'}
                          className={`h-4 w-4 rounded-full border-2 flex-shrink-0 ${
                            item.equipped
                              ? 'border-amber-400 bg-amber-400'
                              : 'border-gray-600'
                          }`}
                        />
                      )}
                      <span className="flex-1 text-sm text-gray-200">{item.name}</span>
                      <span className="text-xs text-gray-500">×{item.quantity}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ══ NOTES TAB ══════════════════════════════════════════════════════ */}
        {tab === 'Notes' && (
          <section>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
              Notes
            </h2>
            <textarea
              defaultValue={char.notes}
              onBlur={(e) => {
                if (e.target.value !== char.notes) {
                  updateMutation.mutate({ notes: e.target.value } as Partial<Character>)
                }
              }}
              placeholder="Session notes, backstory, reminders…"
              rows={18}
              className="w-full resize-none rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            {updateMutation.isPending && (
              <p className="mt-1 text-xs text-gray-500 animate-pulse">Saving…</p>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
