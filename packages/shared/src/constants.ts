import type { AbilityScore, SkillName } from './types'

// ─── Ability scores ───────────────────────────────────────────────────────────

export const ABILITY_SCORES: AbilityScore[] = [
  'strength',
  'dexterity',
  'constitution',
  'intelligence',
  'wisdom',
  'charisma',
]

export const ABILITY_SCORE_LABELS: Record<AbilityScore, string> = {
  strength: 'Strength',
  dexterity: 'Dexterity',
  constitution: 'Constitution',
  intelligence: 'Intelligence',
  wisdom: 'Wisdom',
  charisma: 'Charisma',
}

export const ABILITY_SCORE_ABBREVIATIONS: Record<AbilityScore, string> = {
  strength: 'STR',
  dexterity: 'DEX',
  constitution: 'CON',
  intelligence: 'INT',
  wisdom: 'WIS',
  charisma: 'CHA',
}

// ─── Skills ───────────────────────────────────────────────────────────────────

/** Maps each skill to its governing ability score */
export const SKILL_ABILITY_MAP: Record<SkillName, AbilityScore> = {
  acrobatics: 'dexterity',
  'animal-handling': 'wisdom',
  arcana: 'intelligence',
  athletics: 'strength',
  deception: 'charisma',
  history: 'intelligence',
  insight: 'wisdom',
  intimidation: 'charisma',
  investigation: 'intelligence',
  medicine: 'wisdom',
  nature: 'intelligence',
  perception: 'wisdom',
  performance: 'charisma',
  persuasion: 'charisma',
  religion: 'intelligence',
  'sleight-of-hand': 'dexterity',
  stealth: 'dexterity',
  survival: 'wisdom',
}

export const SKILL_LABELS: Record<SkillName, string> = {
  acrobatics: 'Acrobatics',
  'animal-handling': 'Animal Handling',
  arcana: 'Arcana',
  athletics: 'Athletics',
  deception: 'Deception',
  history: 'History',
  insight: 'Insight',
  intimidation: 'Intimidation',
  investigation: 'Investigation',
  medicine: 'Medicine',
  nature: 'Nature',
  perception: 'Perception',
  performance: 'Performance',
  persuasion: 'Persuasion',
  religion: 'Religion',
  'sleight-of-hand': 'Sleight of Hand',
  stealth: 'Stealth',
  survival: 'Survival',
}

// ─── Level / progression ──────────────────────────────────────────────────────

/** Proficiency bonus by character level (levels 1–20) */
export const PROFICIENCY_BONUS_BY_LEVEL: Record<number, number> = {
  1: 2,  2: 2,  3: 2,  4: 2,
  5: 3,  6: 3,  7: 3,  8: 3,
  9: 4,  10: 4, 11: 4, 12: 4,
  13: 5, 14: 5, 15: 5, 16: 5,
  17: 6, 18: 6, 19: 6, 20: 6,
}

/** XP thresholds required to reach each level */
export const XP_THRESHOLDS: Record<number, number> = {
  1: 0,      2: 300,    3: 900,    4: 2700,
  5: 6500,   6: 14000,  7: 23000,  8: 34000,
  9: 48000,  10: 64000, 11: 85000, 12: 100000,
  13: 120000, 14: 140000, 15: 165000, 16: 195000,
  17: 225000, 18: 265000, 19: 305000, 20: 355000,
}

// ─── Ability score generation ─────────────────────────────────────────────────

export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8] as const

/** Point-buy cost for each ability score value (8–15) */
export const POINT_BUY_COSTS: Record<number, number> = {
  8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9,
}

export const POINT_BUY_BUDGET = 27

// ─── Calculation helpers ──────────────────────────────────────────────────────

/** Returns the ability modifier for a given score */
export function getModifier(score: number, level?: number, proficient?: boolean): number {
  let proficiencyBonus = level ? getProficiencyBonus(level) : 0;
  return Math.floor((score - 10) / 2) + (proficient ? proficiencyBonus : 0)
}

/** Formats a modifier as a signed string, e.g. "+3" or "-1" */
export function formatModifier(score: number): string {
  return score >= 0 ? `+${score}` : `${score}`
}

/** Returns the proficiency bonus for a given character level */
export function getProficiencyBonus(level: number): number {
  return PROFICIENCY_BONUS_BY_LEVEL[Math.min(Math.max(level, 1), 20)] ?? 2
}

/** Returns the character level for a given XP total */
export function getLevelFromXp(xp: number): number {
  let level = 1
  for (let l = 20; l >= 1; l--) {
    if (xp >= XP_THRESHOLDS[l]) {
      level = l
      break
    }
  }
  return level
}
