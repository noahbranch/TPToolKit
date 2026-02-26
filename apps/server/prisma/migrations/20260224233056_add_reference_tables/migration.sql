-- CreateTable
CREATE TABLE "Race" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "desc" TEXT NOT NULL DEFAULT '',
    "speed" INTEGER NOT NULL DEFAULT 30,
    "size" TEXT NOT NULL DEFAULT 'Medium',
    "traits" TEXT NOT NULL DEFAULT '',
    "languages" TEXT NOT NULL DEFAULT '',
    "source" TEXT NOT NULL DEFAULT 'wotc-srd',
    "isHomebrew" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Race_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameClass" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "desc" TEXT NOT NULL DEFAULT '',
    "hitDie" INTEGER NOT NULL DEFAULT 8,
    "profArmor" TEXT NOT NULL DEFAULT '',
    "profWeapons" TEXT NOT NULL DEFAULT '',
    "profSkills" TEXT NOT NULL DEFAULT '',
    "spellcastingAbility" TEXT NOT NULL DEFAULT '',
    "isSpellcaster" BOOLEAN NOT NULL DEFAULT false,
    "source" TEXT NOT NULL DEFAULT 'wotc-srd',
    "isHomebrew" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameClass_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Background" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "desc" TEXT NOT NULL DEFAULT '',
    "skillProficiencies" TEXT NOT NULL DEFAULT '',
    "equipment" TEXT NOT NULL DEFAULT '',
    "feature" TEXT NOT NULL DEFAULT '',
    "featureDesc" TEXT NOT NULL DEFAULT '',
    "source" TEXT NOT NULL DEFAULT 'wotc-srd',
    "isHomebrew" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Background_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Weapon" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT '',
    "damageDice" TEXT NOT NULL DEFAULT '',
    "damageType" TEXT NOT NULL DEFAULT '',
    "properties" JSONB NOT NULL DEFAULT '[]',
    "source" TEXT NOT NULL DEFAULT 'wotc-srd',
    "isHomebrew" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Weapon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Armor" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT '',
    "acBase" INTEGER NOT NULL DEFAULT 10,
    "acAddDexmod" BOOLEAN NOT NULL DEFAULT false,
    "acCapDexmod" INTEGER,
    "strengthRequired" INTEGER,
    "stealthDisadvantage" BOOLEAN NOT NULL DEFAULT false,
    "source" TEXT NOT NULL DEFAULT 'wotc-srd',
    "isHomebrew" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Armor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Spell" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "desc" TEXT NOT NULL DEFAULT '',
    "higherLevel" TEXT NOT NULL DEFAULT '',
    "range" TEXT NOT NULL DEFAULT '',
    "components" TEXT NOT NULL DEFAULT '',
    "material" TEXT NOT NULL DEFAULT '',
    "ritual" BOOLEAN NOT NULL DEFAULT false,
    "duration" TEXT NOT NULL DEFAULT '',
    "concentration" BOOLEAN NOT NULL DEFAULT false,
    "castingTime" TEXT NOT NULL DEFAULT '',
    "level" TEXT NOT NULL DEFAULT '',
    "levelInt" INTEGER NOT NULL DEFAULT 0,
    "school" TEXT NOT NULL DEFAULT '',
    "classes" TEXT NOT NULL DEFAULT '',
    "source" TEXT NOT NULL DEFAULT 'wotc-srd',
    "isHomebrew" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Spell_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Race_slug_key" ON "Race"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "GameClass_slug_key" ON "GameClass"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Background_slug_key" ON "Background"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Weapon_key_key" ON "Weapon"("key");

-- CreateIndex
CREATE UNIQUE INDEX "Armor_key_key" ON "Armor"("key");

-- CreateIndex
CREATE UNIQUE INDEX "Spell_slug_key" ON "Spell"("slug");
