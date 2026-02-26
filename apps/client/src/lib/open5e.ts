import axios from 'axios'
import { api } from './api'

// External Open5e client — only used for data not yet seeded locally
const OPEN5E_BASE = 'https://api.open5e.com'
const SRD_FILTER = 'document__slug=wotc-srd'
const open5e = axios.create({ baseURL: OPEN5E_BASE })
async function fetchAllExternal<T>(url: string): Promise<T[]> {
  const res = await open5e.get<{ results: T[] }>(url)
  return res.data.results
}

export const open5eApi = {
  // ── Served from local DB (seeded from Open5e) ─────────────────────────────
  getRaces: (): Promise<Open5eRace[]> =>
    api.get('/reference/races').then((r) => r.data),
  getClasses: (): Promise<Open5eClass[]> =>
    api.get('/reference/classes').then((r) => r.data),
  getBackgrounds: (): Promise<Open5eBackground[]> =>
    api.get('/reference/backgrounds').then((r) => r.data),
  getSpellsByClass: (className: string): Promise<Open5eSpell[]> =>
    api.get(`/reference/spells?class=${encodeURIComponent(className)}`).then((r) => r.data),
  getWeapons: (): Promise<Open5eWeapon[]> =>
    api.get('/reference/weapons').then((r) => r.data),
  getArmor: (): Promise<Open5eArmor[]> =>
    api.get('/reference/armor').then((r) => r.data),

  // ── Still fetched from Open5e directly (not yet seeded) ───────────────────
  getFeats: () => fetchAllExternal<Open5eFeat>(`/v2/feats/?${SRD_FILTER}&limit=100`),
  getMonsters: (params?: string) =>
    fetchAllExternal<Open5eMonster>(`/v1/monsters/?${SRD_FILTER}&limit=100${params ? `&${params}` : ''}`),
  searchAll: (text: string) =>
    open5e.get(`/v1/search/?text=${encodeURIComponent(text)}`).then((r) => r.data.results),
}

// ─── Open5e shape types ───────────────────────────────────────────────────────

export interface Open5eRace {
  slug: string
  name: string
  desc: string
  asi_desc: string
  age: string
  alignment: string
  size: string
  speed: { walk: number }
  languages: string
  traits: string
  subraces: Array<{ name: string; desc: string }>
}

export interface Open5eClass {
  slug: string
  name: string
  desc: string
  hit_die: number
  prof_armor: string
  prof_weapons: string
  prof_skills: string
  spellcasting_ability: string
  subtypes_name: string
}

export interface Open5eBackground {
  slug: string
  name: string
  desc: string
  skill_proficiencies: string
  tool_proficiencies?: string
  languages?: string
  equipment: string
  feature: string
  feature_desc: string
  source?: string
  isHomebrew?: boolean
}

export interface Open5eFeat {
  name: string
  desc: string
  prerequisite?: string
}

export interface Open5eSpell {
  slug: string
  name: string
  desc: string
  higher_level?: string
  range: string
  components: string
  material?: string
  ritual: boolean
  duration: string
  concentration: boolean
  casting_time: string
  level: string
  level_int: number
  school: string
  classes: string
}

export interface Open5eWeapon {
  key: string
  name: string
  category: string
  damage_dice: string
  damage_type: string
  properties: string[]
  weight?: string
  cost?: string
}

export interface Open5eArmor {
  key: string
  name: string
  category: string
  ac_base: number
  ac_add_dexmod: boolean
  ac_cap_dexmod?: number
  strength_required?: number
  stealth_disadvantage: boolean
  cost?: string
  weight?: string
}

export interface Open5eMonster {
  slug: string
  name: string
  size: string
  type: string
  alignment: string
  armor_class: number
  hit_points: number
  hit_dice: string
  speed: Record<string, number>
  strength: number
  dexterity: number
  constitution: number
  intelligence: number
  wisdom: number
  charisma: number
  challenge_rating: string
  actions?: Array<{ name: string; desc: string }>
  special_abilities?: Array<{ name: string; desc: string }>
}
