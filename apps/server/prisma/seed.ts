/**
 * Seed script — populates reference tables from the Open5e API.
 * Run with: pnpm --filter server prisma:seed
 *
 * All rows are idempotent (upsert on slug/key). Re-running is safe.
 * The `update: {}` keeps existing homebrew rows unchanged.
 */

import { PrismaClient } from '@prisma/client'
import * as dotenv from 'dotenv'
import * as path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../../../.env') })

const prisma = new PrismaClient()

const BASE = 'https://api.open5e.com'

// ─── Paginated fetch helpers ──────────────────────────────────────────────────

async function fetchAllV1<T>(endpoint: string): Promise<T[]> {
  const results: T[] = []
  let url: string | null = `${BASE}${endpoint}`
  while (url) {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Open5e v1 error ${res.status}: ${url}`)
    const data = (await res.json()) as { results: T[]; next: string | null }
    results.push(...data.results)
    url = data.next
  }
  return results
}

async function fetchAllV2<T>(endpoint: string): Promise<T[]> {
  const results: T[] = []
  let url: string | null = `${BASE}${endpoint}`
  while (url) {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Open5e v2 error ${res.status}: ${url}`)
    const data = (await res.json()) as { results: T[]; next: string | null }
    results.push(...data.results)
    url = data.next
  }
  return results
}

// ─── Raw API shapes ───────────────────────────────────────────────────────────

interface V1Race {
  slug: string
  name: string
  desc: string
  speed: { walk: number } | null
  size: string
  traits: string
  languages: string
}

interface V1Class {
  slug: string
  name: string
  desc: string
  hit_die: number
  prof_armor: string
  prof_weapons: string
  prof_skills: string
  spellcasting_ability: string
}

interface V2Background {
  key: string
  name: string
  desc: string
  benefits: Array<{ name: string; type: string; desc: string }> | null
}

interface V2Weapon {
  key: string
  name: string
  is_simple: boolean
  damage_dice: string | null
  damage_type: { name: string } | null
  properties: Array<{ property: { name: string } }> | null
}

interface V2Armor {
  key: string
  name: string
  category: string
  ac_base: number
  ac_add_dexmod: boolean
  ac_cap_dexmod: number | null
  strength_score_required: number | null
  grants_stealth_disadvantage: boolean
}

interface V1Spell {
  slug: string
  name: string
  desc: string
  higher_level: string
  range: string
  components: string
  material: string
  ritual: boolean
  duration: string
  concentration: boolean
  casting_time: string
  level: string
  level_int: number
  school: string
  dnd_class: string
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const SPELLCASTING_CLASSES = new Set([
  'bard', 'cleric', 'druid', 'paladin', 'ranger',
  'sorcerer', 'warlock', 'wizard',
])

function benefitByType(bg: V2Background, type: string) {
  return bg.benefits?.find((b) => b.type === type)
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🌱 Seeding reference data from Open5e API…\n')

  // ── Races ─────────────────────────────────────────────────────────────────
  process.stdout.write('  Races …')
  const races = await fetchAllV1<V1Race>('/v1/races/?document__slug=wotc-srd&limit=100')
  for (const r of races) {
    await prisma.race.upsert({
      where: { slug: r.slug },
      update: {},
      create: {
        slug: r.slug,
        name: r.name,
        desc: r.desc ?? '',
        speed: r.speed?.walk ?? 30,
        size: r.size ?? 'Medium',
        traits: r.traits ?? '',
        languages: r.languages ?? '',
        source: 'wotc-srd',
      },
    })
  }
  console.log(` ${races.length} ✓`)

  // ── Classes ───────────────────────────────────────────────────────────────
  process.stdout.write('  Classes …')
  const classes = await fetchAllV1<V1Class>('/v1/classes/?document__slug=wotc-srd&limit=100')
  for (const c of classes) {
    await prisma.gameClass.upsert({
      where: { slug: c.slug },
      update: {},
      create: {
        slug: c.slug,
        name: c.name,
        desc: c.desc ?? '',
        hitDie: c.hit_die ?? 8,
        profArmor: c.prof_armor ?? '',
        profWeapons: c.prof_weapons ?? '',
        profSkills: c.prof_skills ?? '',
        spellcastingAbility: c.spellcasting_ability ?? '',
        isSpellcaster: SPELLCASTING_CLASSES.has(c.name.toLowerCase()),
        source: 'wotc-srd',
      },
    })
  }
  console.log(` ${classes.length} ✓`)

  // ── Backgrounds ───────────────────────────────────────────────────────────
  // v2 srd-2024 has 4 core SRD backgrounds (Acolyte, Criminal, Sage, Soldier).
  // More can be added as homebrew via the future homebrew UI.
  process.stdout.write('  Backgrounds …')
  const backgrounds = await fetchAllV2<V2Background>(
    '/v2/backgrounds/?document__key=srd-2024&limit=100',
  )
  for (const bg of backgrounds) {
    const slug = bg.key
    const skillBenefit = benefitByType(bg, 'skill_proficiency')
    const equipBenefit = benefitByType(bg, 'equipment')
    const featureBenefit = bg.benefits?.find(
      (b) =>
        !['skill_proficiency', 'equipment', 'language', 'ability_score',
          'adventures_and_advancement', 'connection_and_memento'].includes(b.type),
    )
    await prisma.background.upsert({
      where: { slug },
      update: {},
      create: {
        slug,
        name: bg.name,
        desc: bg.desc ?? '',
        skillProficiencies: skillBenefit?.desc ?? '',
        equipment: equipBenefit?.desc ?? '',
        feature: featureBenefit?.name ?? '',
        featureDesc: featureBenefit?.desc ?? '',
        source: 'srd-2024',
      },
    })
  }
  console.log(` ${backgrounds.length} ✓`)

  // ── Weapons ───────────────────────────────────────────────────────────────
  process.stdout.write('  Weapons …')
  const weapons = await fetchAllV2<V2Weapon>('/v2/weapons/?document__key=srd-2024&limit=200')
  for (const w of weapons) {
    await prisma.weapon.upsert({
      where: { key: w.key },
      update: {},
      create: {
        key: w.key,
        name: w.name,
        category: w.is_simple ? 'Simple' : 'Martial',
        damageDice: w.damage_dice ?? '',
        damageType: w.damage_type?.name ?? '',
        properties: (w.properties ?? []).map((p) => p.property?.name).filter(Boolean),
        source: 'srd-2024',
      },
    })
  }
  console.log(` ${weapons.length} ✓`)

  // ── Armor ─────────────────────────────────────────────────────────────────
  process.stdout.write('  Armor …')
  const armors = await fetchAllV2<V2Armor>('/v2/armor/?document__key=srd-2024&limit=100')
  for (const a of armors) {
    await prisma.armor.upsert({
      where: { key: a.key },
      update: {},
      create: {
        key: a.key,
        name: a.name,
        category: a.category ?? '',
        acBase: a.ac_base ?? 10,
        acAddDexmod: a.ac_add_dexmod ?? false,
        acCapDexmod: a.ac_cap_dexmod ?? null,
        strengthRequired: a.strength_score_required ?? null,
        stealthDisadvantage: a.grants_stealth_disadvantage ?? false,
        source: 'srd-2024',
      },
    })
  }
  console.log(` ${armors.length} ✓`)

  // ── Spells ────────────────────────────────────────────────────────────────
  // v1 gives 319 SRD spells with correct dnd_class comma-separated field.
  process.stdout.write('  Spells …')
  const spells = await fetchAllV1<V1Spell>('/v1/spells/?document__slug=wotc-srd&limit=500')
  for (const s of spells) {
    await prisma.spell.upsert({
      where: { slug: s.slug },
      update: {},
      create: {
        slug: s.slug,
        name: s.name,
        desc: s.desc ?? '',
        higherLevel: s.higher_level ?? '',
        range: s.range ?? '',
        components: s.components ?? '',
        material: s.material ?? '',
        ritual: s.ritual === true || (s.ritual as unknown) === 'yes',
        duration: s.duration ?? '',
        concentration: s.concentration === true || (s.concentration as unknown) === 'yes',
        castingTime: s.casting_time ?? '',
        level: s.level ?? '',
        levelInt: s.level_int ?? 0,
        school: s.school ?? '',
        classes: s.dnd_class ?? '',
        source: 'wotc-srd',
      },
    })
  }
  console.log(` ${spells.length} ✓`)

  console.log('\n✅ Seed complete!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
