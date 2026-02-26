import { Router, type IRouter } from 'express'
import { prisma } from '../db'
import { requireAuth, type AuthRequest } from '../middleware/auth'
import { CreateCharacterSchema, UpdateHpSchema, getProficiencyBonus, getModifier } from '@tptoolkit/shared'

const router: IRouter = Router()

// All character routes require auth
router.use(requireAuth)

// GET /api/characters — list current user's characters
router.get('/', async (req: AuthRequest, res) => {
  const characters = await prisma.character.findMany({
    where: { userId: req.user!.userId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true, name: true, level: true, race: true,
      class: true, background: true, currentHp: true,
      maxHp: true, armorClass: true, createdAt: true,
    },
  })
  res.json(characters)
})

// POST /api/characters — create a new character
router.post('/', async (req: AuthRequest, res) => {
  const result = CreateCharacterSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({ error: result.error.flatten() })
    return
  }

  const d = result.data
  const profBonus = getProficiencyBonus(1)
  const conMod = getModifier(d.constitution)

  const character = await prisma.character.create({
    data: {
      userId: req.user!.userId,
      name: d.name,
      race: d.race,
      class: d.class,
      background: d.background,
      strength: d.strength,
      dexterity: d.dexterity,
      constitution: d.constitution,
      intelligence: d.intelligence,
      wisdom: d.wisdom,
      charisma: d.charisma,
      maxHp: d.maxHp,
      currentHp: d.maxHp,
      armorClass: d.armorClass,
      speed: d.speed,
      hitDiceRemaining: 1,
    },
  })

  res.status(201).json(character)
})

// GET /api/characters/:id — fetch a single character (owner only)
router.get('/:id', async (req: AuthRequest, res) => {
  const id = req.params.id as string
  const character = await prisma.character.findFirst({
    where: { id, userId: req.user!.userId },
  })
  if (!character) {
    res.status(404).json({ error: 'Character not found' })
    return
  }
  res.json(character)
})

// PUT /api/characters/:id — full update (owner only)
router.put('/:id', async (req: AuthRequest, res) => {
  const id = req.params.id as string
  const existing = await prisma.character.findFirst({
    where: { id, userId: req.user!.userId },
  })
  if (!existing) {
    res.status(404).json({ error: 'Character not found' })
    return
  }

  const character = await prisma.character.update({
    where: { id },
    data: req.body,
  })
  res.json(character)
})

// PATCH /api/characters/:id/hp — quick HP update (used during combat)
router.patch('/:id/hp', async (req: AuthRequest, res) => {
  const id = req.params.id as string
  const result = UpdateHpSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({ error: result.error.flatten() })
    return
  }

  const existing = await prisma.character.findFirst({
    where: { id, userId: req.user!.userId },
  })
  if (!existing) {
    res.status(404).json({ error: 'Character not found' })
    return
  }

  // Clamp HP between 0 and maxHp
  const newHp = Math.min(Math.max(result.data.currentHp, 0), existing.maxHp)
  const character = await prisma.character.update({
    where: { id },
    data: { currentHp: newHp, tempHp: result.data.tempHp ?? existing.tempHp },
    select: { id: true, currentHp: true, tempHp: true, maxHp: true },
  })
  res.json(character)
})

// DELETE /api/characters/:id
router.delete('/:id', async (req: AuthRequest, res) => {
  const id = req.params.id as string
  const existing = await prisma.character.findFirst({
    where: { id, userId: req.user!.userId },
  })
  if (!existing) {
    res.status(404).json({ error: 'Character not found' })
    return
  }
  await prisma.character.delete({ where: { id } })
  res.status(204).send()
})

export default router
