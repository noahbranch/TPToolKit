import { create } from 'zustand'

export interface WizardCharacterData {
  // Step 1 — Basic Info
  name: string
  alignment: string

  // Step 2 — Race
  race: string
  raceName: string
  raceTraits: string

  // Step 3 — Class
  class: string
  className: string
  hitDie: number
  isSpellcaster: boolean

  // Step 4 — Background
  background: string
  backgroundName: string

  // Step 5 — Ability Scores
  strength: number
  dexterity: number
  constitution: number
  intelligence: number
  wisdom: number
  charisma: number

  // Step 6 — Equipment (slugs / names chosen)
  equipment: string[]

  // Step 7 — Spells
  spellsKnown: string[]

  // Derived
  maxHp: number
  armorClass: number
  speed: number
}

const DEFAULT_DATA: WizardCharacterData = {
  name: '', alignment: '',
  race: '', raceName: '', raceTraits: '',
  class: '', className: '', hitDie: 8, isSpellcaster: false,
  background: '', backgroundName: '',
  strength: 10, dexterity: 10, constitution: 10,
  intelligence: 10, wisdom: 10, charisma: 10,
  equipment: [],
  spellsKnown: [],
  maxHp: 8, armorClass: 10, speed: 30,
}

interface WizardState {
  step: number
  data: WizardCharacterData
  setStep: (step: number) => void
  nextStep: () => void
  prevStep: () => void
  update: (patch: Partial<WizardCharacterData>) => void
  reset: () => void
}

export const TOTAL_STEPS = 8

export const useWizardStore = create<WizardState>((set) => ({
  step: 1,
  data: { ...DEFAULT_DATA },

  setStep: (step) => set({ step }),
  nextStep: () => set((s) => ({ step: Math.min(s.step + 1, TOTAL_STEPS) })),
  prevStep: () => set((s) => ({ step: Math.max(s.step - 1, 1) })),
  update: (patch) => set((s) => ({ data: { ...s.data, ...patch } })),
  reset: () => set({ step: 1, data: { ...DEFAULT_DATA } }),
}))
