// ─── Core D&D types ──────────────────────────────────────────────────────────

export type AbilityScore =
  | 'strength'
  | 'dexterity'
  | 'constitution'
  | 'intelligence'
  | 'wisdom'
  | 'charisma'

export type SkillName =
  | 'acrobatics'
  | 'animal-handling'
  | 'arcana'
  | 'athletics'
  | 'deception'
  | 'history'
  | 'insight'
  | 'intimidation'
  | 'investigation'
  | 'medicine'
  | 'nature'
  | 'perception'
  | 'performance'
  | 'persuasion'
  | 'religion'
  | 'sleight-of-hand'
  | 'stealth'
  | 'survival'

export interface AbilityScores {
  strength: number
  dexterity: number
  constitution: number
  intelligence: number
  wisdom: number
  charisma: number
}

export interface Currency {
  gp: number
  sp: number
  cp: number
  ep: number
  pp: number
}

export interface SpellSlotLevel {
  max: number
  used: number
}

export type SpellSlots = Record<string, SpellSlotLevel>

export interface InventoryItem {
  id: string
  name: string
  quantity: number
  weight?: number
  description?: string
  equipped?: boolean
}

// ─── User / Auth types ───────────────────────────────────────────────────────

export type UserRole = 'PLAYER' | 'DM'

export interface JwtPayload {
  userId: string
  username: string
  role: UserRole
}

// ─── Session / Combat types ──────────────────────────────────────────────────

export type SessionState = 'LOBBY' | 'ACTIVE' | 'ENDED'

export type CombatantType = 'player' | 'monster' | 'npc'

export interface CombatantSummary {
  id: string
  name: string
  type: CombatantType
  initiative: number
  currentHp: number
  maxHp: number
  armorClass: number
  conditions: string[]
  isActive: boolean
}

// ─── Socket.IO event payloads ────────────────────────────────────────────────

export interface SessionJoinPayload {
  sessionCode: string
  characterId: string
}

export interface SessionPlayerJoinedPayload {
  userId: string
  displayName: string
  characterId: string
  characterName: string
}

export interface CombatStartPayload {
  combatants: Array<{
    id: string
    name: string
    type: CombatantType
    initiative?: number
    currentHp: number
    maxHp: number
    armorClass: number
  }>
}

export interface CombatHpUpdatePayload {
  combatantId: string
  newHp: number
}

export interface CombatHpBroadcastPayload {
  combatantId: string
  newHp: number
  delta: number // positive = heal, negative = damage
}

export interface CombatConditionUpdatePayload {
  combatantId: string
  conditions: string[]
}

export interface CombatTurnChangedPayload {
  currentTurnId: string
  round: number
}
