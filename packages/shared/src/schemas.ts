import { z } from 'zod'

// ─── Auth schemas ─────────────────────────────────────────────────────────────

export const RegisterSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be at most 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  displayName: z.string().min(1).max(50).optional(),
  role: z.enum(['PLAYER', 'DM']).default('PLAYER'),
})

export const LoginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
})

// ─── Character schemas ────────────────────────────────────────────────────────

const abilityScoreField = z.number().int().min(1).max(30).default(10)

export const CreateCharacterSchema = z.object({
  name: z.string().min(1, 'Character name is required').max(100),
  race: z.string().min(1, 'Race is required'),
  class: z.string().min(1, 'Class is required'),
  background: z.string().min(1, 'Background is required'),
  strength: abilityScoreField,
  dexterity: abilityScoreField,
  constitution: abilityScoreField,
  intelligence: abilityScoreField,
  wisdom: abilityScoreField,
  charisma: abilityScoreField,
  maxHp: z.number().int().min(1, 'Max HP must be at least 1'),
  armorClass: z.number().int().min(1).max(30).default(10),
  speed: z.number().int().min(0).default(30),
})

export const UpdateHpSchema = z.object({
  currentHp: z.number().int(),
  tempHp: z.number().int().min(0).optional(),
})

// ─── Session schemas ──────────────────────────────────────────────────────────

export const CreateSessionSchema = z.object({
  name: z.string().min(1, 'Session name is required').max(100),
})

export const JoinSessionSchema = z.object({
  code: z
    .string()
    .length(6, 'Session code must be exactly 6 characters')
    .toUpperCase(),
  characterId: z.string().min(1, 'Character selection is required'),
})

// ─── Inferred types ───────────────────────────────────────────────────────────

export type RegisterInput = z.infer<typeof RegisterSchema>
export type LoginInput = z.infer<typeof LoginSchema>
export type CreateCharacterInput = z.infer<typeof CreateCharacterSchema>
export type UpdateHpInput = z.infer<typeof UpdateHpSchema>
export type CreateSessionInput = z.infer<typeof CreateSessionSchema>
export type JoinSessionInput = z.infer<typeof JoinSessionSchema>
