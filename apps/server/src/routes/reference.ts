import { Router, type IRouter } from 'express'
import { prisma } from '../db'

const router: IRouter = Router()

// No auth required — reference data is public to any client.

// GET /api/reference/races
router.get('/races', async (_req, res) => {
  const rows = await prisma.race.findMany({ orderBy: { name: 'asc' } })
  res.json(
    rows.map((r) => ({
      slug: r.slug,
      name: r.name,
      desc: r.desc,
      speed: { walk: r.speed },
      size: r.size,
      traits: r.traits,
      languages: r.languages,
      subraces: [],
      source: r.source,
      isHomebrew: r.isHomebrew,
    })),
  )
})

// GET /api/reference/classes
router.get('/classes', async (_req, res) => {
  const rows = await prisma.gameClass.findMany({ orderBy: { name: 'asc' } })
  res.json(
    rows.map((c) => ({
      slug: c.slug,
      name: c.name,
      desc: c.desc,
      hit_die: c.hitDie,
      prof_armor: c.profArmor,
      prof_weapons: c.profWeapons,
      prof_skills: c.profSkills,
      spellcasting_ability: c.spellcastingAbility,
      subtypes_name: '',
      isSpellcaster: c.isSpellcaster,
      source: c.source,
      isHomebrew: c.isHomebrew,
    })),
  )
})

// GET /api/reference/backgrounds
router.get('/backgrounds', async (_req, res) => {
  const rows = await prisma.background.findMany({ orderBy: { name: 'asc' } })
  res.json(
    rows.map((b) => ({
      slug: b.slug,
      name: b.name,
      desc: b.desc,
      skill_proficiencies: b.skillProficiencies,
      tool_proficiencies: '',
      languages: '',
      equipment: b.equipment,
      feature: b.feature,
      feature_desc: b.featureDesc,
      source: b.source,
      isHomebrew: b.isHomebrew,
    })),
  )
})

// GET /api/reference/weapons
router.get('/weapons', async (_req, res) => {
  const rows = await prisma.weapon.findMany({ orderBy: { name: 'asc' } })
  res.json(
    rows.map((w) => ({
      key: w.key,
      name: w.name,
      category: w.category,
      damage_dice: w.damageDice,
      damage_type: w.damageType,
      properties: w.properties as string[],
      source: w.source,
      isHomebrew: w.isHomebrew,
    })),
  )
})

// GET /api/reference/armor
router.get('/armor', async (_req, res) => {
  const rows = await prisma.armor.findMany({ orderBy: { name: 'asc' } })
  res.json(
    rows.map((a) => ({
      key: a.key,
      name: a.name,
      category: a.category,
      ac_base: a.acBase,
      ac_add_dexmod: a.acAddDexmod,
      ac_cap_dexmod: a.acCapDexmod,
      strength_required: a.strengthRequired,
      stealth_disadvantage: a.stealthDisadvantage,
      source: a.source,
      isHomebrew: a.isHomebrew,
    })),
  )
})

// GET /api/reference/spells?class=Wizard
router.get('/spells', async (req, res) => {
  const className = typeof req.query.class === 'string' ? req.query.class : undefined
  const rows = await prisma.spell.findMany({
    where: className
      ? { classes: { contains: className, mode: 'insensitive' } }
      : undefined,
    orderBy: [{ levelInt: 'asc' }, { name: 'asc' }],
  })
  res.json(
    rows.map((s) => ({
      slug: s.slug,
      name: s.name,
      desc: s.desc,
      higher_level: s.higherLevel,
      range: s.range,
      components: s.components,
      material: s.material,
      ritual: s.ritual,
      duration: s.duration,
      concentration: s.concentration,
      casting_time: s.castingTime,
      level: s.level,
      level_int: s.levelInt,
      school: s.school,
      classes: s.classes,
      source: s.source,
      isHomebrew: s.isHomebrew,
    })),
  )
})

export default router
