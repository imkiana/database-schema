import * as DB from "tsondb/schema/dsl"
import {
  ArmorIdentifier,
  CloseCombatTechniqueIdentifier,
  ItemIdentifier,
  RangedCombatTechniqueIdentifier,
  StaffEnchantmentIdentifier,
} from "../../_Identifier.ts"
import { NestedTranslationMap } from "../../Locale.ts"
import { Errata } from "../../source/_Erratum.ts"
import { src } from "../../source/_PublicationRef.ts"
import { Cost } from "./_Item.ts"

const hasTierPriceFactor = (tiers: unknown): boolean =>
  Array.isArray(tiers) &&
  tiers.some(
    (tier: unknown) =>
      typeof tier === "object" &&
      tier !== null &&
      "priceFactor" in tier &&
      tier.priceFactor !== undefined,
  )

const hasItemMaterialPriceSource = (content: unknown): boolean => {
  if (typeof content !== "object" || content === null) {
    return false
  }

  return (
    ("rawItem" in content && content.rawItem !== undefined) ||
    ("costPerStone" in content && content.costPerStone !== undefined) ||
    ("priceFactor" in content && content.priceFactor !== undefined) ||
    ("traditionArtifact" in content && content.traditionArtifact !== undefined) ||
    ("weapon" in content && hasTierPriceFactor(content.weapon)) ||
    ("armor" in content && hasTierPriceFactor(content.armor))
  )
}

export const ItemMaterial = DB.Entity(import.meta.url, {
  name: "ItemMaterial",
  namePlural: "ItemMaterials",
  type: () =>
    DB.Object({
      category: DB.Required({
        comment: "The material category (e.g. Metal, MagicalMetal, Wood, Stone, Leather).",
        type: DB.IncludeIdentifier(ItemMaterialCategory),
      }),
      rawItem: DB.Optional({
        comment: "Optional reference to the corresponding raw material Item entry for pricing.",
        type: ItemIdentifier(),
      }),
      costPerStone: DB.Optional({
        comment:
          "Price in silverthalers per stone, if printed directly for this material (supports Fixed, Range, Various, or Invaluable).",
        type: DB.IncludeIdentifier(Cost),
      }),
      priceFactor: DB.Optional({
        comment:
          "Price multiplier applied to an item's list price (AS&L S. 45). For tiered magical metals, set priceFactor on each weapon/armor tier instead.",
        type: DB.Float({ minimum: { value: 0, isExclusive: true } }),
      }),
      allowsCraftingTechniques: DB.Optional({
        comment:
          "Whether special crafting techniques may be applied. Defaults to true; set false for magical metals (KdS S. 171).",
        type: DB.Boolean(),
      }),
      weapon: DB.Optional({
        comment: "Material modifiers when crafting weapons (one entry per percentage tier).",
        type: DB.Array(DB.IncludeIdentifier(ItemMaterialWeaponTier), { minItems: 1 }),
      }),
      armor: DB.Optional({
        comment: "Material modifiers when crafting armor (one entry per percentage tier).",
        type: DB.Array(DB.IncludeIdentifier(ItemMaterialArmorTier), { minItems: 1 }),
      }),
      traditionArtifact: DB.Optional({
        comment:
          "Wooden tradition artifact properties and effects per artifact type (ADK S. 307–312).",
        type: DB.IncludeIdentifier(ItemMaterialTraditionArtifact),
      }),
      src,
      translations: NestedTranslationMap(
        DB.Required,
        "ItemMaterial",
        DB.Object({
          name: DB.Required({
            comment: "The material's name.",
            type: DB.String({ minLength: 1 }),
          }),
          properties: DB.Optional({
            comment: "Descriptive properties (e.g. color, hardness, weather resistance).",
            type: DB.String({ minLength: 1 }),
          }),
          note: DB.Optional({
            comment: "Additional rules notes or restrictions.",
            type: DB.String({ minLength: 1, markdown: "block" }),
          }),
          errata: DB.Optional({
            type: DB.IncludeIdentifier(Errata),
          }),
        }),
      ),
    }),
  instanceDisplayName: {},
  uniqueConstraints: [
    {
      entityMapKeyPath: "translations",
      keyPathInEntityMap: "name",
    },
  ],
  customConstraints: ({ instanceContent }) => {
    if (!hasItemMaterialPriceSource(instanceContent)) {
      return [
        "At least one price source (rawItem, costPerStone, priceFactor, a weapon/armor tier priceFactor, or traditionArtifact.pricePerStone) must be provided.",
      ]
    }

    return []
  },
})

export const ItemMaterialCategory = DB.Enum(import.meta.url, {
  name: "ItemMaterialCategory",
  values: () => ({
    Metal: DB.EnumCase({ type: null }),
    MagicalMetal: DB.EnumCase({ type: null }),
    Wood: DB.EnumCase({ type: null }),
    Horn: DB.EnumCase({ type: null }),
    Bone: DB.EnumCase({ type: null }),
    Stone: DB.EnumCase({ type: null }),
    Fabric: DB.EnumCase({ type: null }),
    Leather: DB.EnumCase({ type: null }),
  }),
})

const CombatTechniqueCheckModifier = DB.TypeAlias(import.meta.url, {
  name: "CombatTechniqueCheckModifier",
  type: () =>
    DB.Object({
      closeCombatTechnique: DB.Optional({
        type: CloseCombatTechniqueIdentifier(),
      }),
      rangedCombatTechnique: DB.Optional({
        type: RangedCombatTechniqueIdentifier(),
      }),
      checkModifier: DB.Required({
        type: DB.Integer(),
      }),
    }),
})

const ItemMaterialWeaponTier = DB.TypeAlias(import.meta.url, {
  name: "ItemMaterialWeaponTier",
  type: () =>
    DB.Object({
      minimumPercentage: DB.Optional({
        comment: "Minimum share of weapon weight in percent (e.g. 25, 50, 75, 100).",
        type: DB.Integer({ minimum: 1, maximum: 100 }),
      }),
      checkModifier: DB.Required({
        comment: "Default modifier to the crafting check.",
        type: DB.Integer(),
      }),
      checkModifiersByCombatTechnique: DB.Optional({
        comment: "Overrides for specific combat techniques (e.g. Khunchomer Stahl, Ebenholz).",
        type: DB.Array(DB.IncludeIdentifier(CombatTechniqueCheckModifier), { minItems: 1 }),
      }),
      damagePointsModifier: DB.Optional({
        type: DB.Integer(),
      }),
      damagePointsAgainstMagical: DB.Optional({
        type: DB.Integer(),
      }),
      damagePointsAgainstMetalArmor: DB.Optional({
        type: DB.Integer(),
      }),
      attackModifier: DB.Optional({
        type: DB.Integer(),
      }),
      breakingPointModifier: DB.Optional({
        type: DB.Integer(),
      }),
      maxAttempts: DB.Optional({
        comment:
          "Maximum number of crafting check attempts (e.g. 5 for Toschkril/Endurium/Titanium).",
        type: DB.Integer({ minimum: 1 }),
      }),
      priceFactor: DB.Optional({
        comment:
          "Price multiplier applied to the weapon's list price for this percentage tier (AS&L S. 45).",
        type: DB.Float({ minimum: { value: 0, isExclusive: true } }),
      }),
      isMagic: DB.Optional({
        type: DB.Boolean(),
      }),
      isUnbreakable: DB.Optional({
        type: DB.Boolean(),
      }),
      doubleDamageAgainstGhosts: DB.Optional({
        type: DB.Boolean(),
      }),
      rustResistant: DB.Optional({
        type: DB.Boolean(),
      }),
      acidResistant: DB.Optional({
        type: DB.Boolean(),
      }),
      translations: NestedTranslationMap(
        DB.Optional,
        "ItemMaterialWeaponTier",
        DB.Object({
          note: DB.Required({
            type: DB.String({ minLength: 1, markdown: "inline" }),
          }),
        }),
      ),
    }),
})

const ItemMaterialArmorTier = DB.TypeAlias(import.meta.url, {
  name: "ItemMaterialArmorTier",
  type: () =>
    DB.Object({
      minimumPercentage: DB.Optional({
        comment: "Minimum share of armor weight in percent (e.g. 10, 25, 100).",
        type: DB.Integer({ minimum: 1, maximum: 100 }),
      }),
      checkModifier: DB.Required({
        comment: "Modifier to the crafting check.",
        type: DB.Integer(),
      }),
      protectionModifier: DB.Optional({
        type: DB.Integer(),
      }),
      protectionAgainstMagic: DB.Optional({
        type: DB.Integer(),
      }),
      protectionAgainstGhosts: DB.Optional({
        type: DB.Integer(),
      }),
      encumbranceModifier: DB.Optional({
        type: DB.Integer(),
      }),
      sturdinessModifier: DB.Optional({
        type: DB.Integer(),
      }),
      maxAttempts: DB.Optional({
        comment:
          "Maximum number of crafting check attempts (e.g. 5 for Toschkril/Endurium/Titanium).",
        type: DB.Integer({ minimum: 1 }),
      }),
      priceFactor: DB.Optional({
        comment:
          "Price multiplier applied to the armor's list price for this percentage tier (AS&L S. 45).",
        type: DB.Float({ minimum: { value: 0, isExclusive: true } }),
      }),
      allowedBaseArmor: DB.Optional({
        comment:
          "Optional restriction to specific base Armor types (e.g. Plattenrüstung for Arkanium/Mindorium).",
        type: DB.Array(ArmorIdentifier(), { minItems: 1, uniqueItems: true }),
      }),
      isMagic: DB.Optional({
        type: DB.Boolean(),
      }),
      ignoreSpeedPenalty: DB.Optional({
        type: DB.Boolean(),
      }),
      ignoreInitiativePenalty: DB.Optional({
        type: DB.Boolean(),
      }),
      isFireproof: DB.Optional({
        type: DB.Boolean(),
      }),
      rustResistant: DB.Optional({
        type: DB.Boolean(),
      }),
      noMessergrasDamage: DB.Optional({
        type: DB.Boolean(),
      }),
      translations: NestedTranslationMap(
        DB.Optional,
        "ItemMaterialArmorTier",
        DB.Object({
          note: DB.Required({
            type: DB.String({ minLength: 1, markdown: "inline" }),
          }),
        }),
      ),
    }),
})

const ItemMaterialTraditionArtifactType = DB.Enum(import.meta.url, {
  name: "ItemMaterialTraditionArtifactType",
  values: () => ({
    AlchemistBowl: DB.EnumCase({ type: null }),
    FlyingDevice: DB.EnumCase({ type: null }),
    JesterToy: DB.EnumCase({ type: null }),
    SoulInstrument: DB.EnumCase({ type: null }),
    FamilyChronicle: DB.EnumCase({ type: null }),
    MagicInstrument: DB.EnumCase({ type: null }),
    MageStaff: DB.EnumCase({ type: null }),
    Wand: DB.EnumCase({ type: null }),
  }),
})

const ItemMaterialTraditionArtifactEffect = DB.TypeAlias(import.meta.url, {
  name: "ItemMaterialTraditionArtifactEffect",
  type: () =>
    DB.Object({
      type: DB.Required({
        type: DB.IncludeIdentifier(ItemMaterialTraditionArtifactType),
      }),
      volumePointsModifier: DB.Optional({
        type: DB.Integer(),
      }),
      aspCostModifier: DB.Optional({
        type: DB.Integer(),
      }),
      damagePointsModifier: DB.Optional({
        type: DB.Integer(),
      }),
      breakingPointModifier: DB.Optional({
        type: DB.Integer(),
      }),
      fumbleThreshold: DB.Optional({
        comment: "Lower bound of critical fumble range on 1D20 (e.g. 19 for 19-20, 18 for 18-20).",
        type: DB.Integer({ minimum: 1, maximum: 20 }),
      }),
      fireIndestructible: DB.Optional({
        type: DB.Boolean(),
      }),
      blockedStaffEnchantments: DB.Optional({
        type: DB.Array(StaffEnchantmentIdentifier(), { minItems: 1, uniqueItems: true }),
      }),
      translations: NestedTranslationMap(
        DB.Optional,
        "ItemMaterialTraditionArtifactEffect",
        DB.Object({
          effect: DB.Optional({
            type: DB.String({ minLength: 1, markdown: "inline" }),
          }),
          note: DB.Optional({
            type: DB.String({ minLength: 1, markdown: "inline" }),
          }),
        }),
      ),
    }),
})

const ItemMaterialTraditionArtifact = DB.TypeAlias(import.meta.url, {
  name: "ItemMaterialTraditionArtifact",
  type: () =>
    DB.Object({
      checkModifier: DB.Required({
        comment: "Modifier to the crafting check when building a wooden tradition artifact.",
        type: DB.Integer(),
      }),
      pricePerStone: DB.Required({
        comment: "Wood price in silverthalers per stone (ADK S. 307–308).",
        type: DB.Float({ minimum: { value: 0, isExclusive: true } }),
      }),
      effects: DB.Required({
        comment: "Effects per tradition artifact type (ADK S. 309–310).",
        type: DB.Array(DB.IncludeIdentifier(ItemMaterialTraditionArtifactEffect), { minItems: 1 }),
      }),
      translations: NestedTranslationMap(
        DB.Optional,
        "ItemMaterialTraditionArtifact",
        DB.Object({
          affinities: DB.Optional({
            type: DB.String({ minLength: 1 }),
          }),
          generalNote: DB.Optional({
            type: DB.String({ minLength: 1, markdown: "inline" }),
          }),
        }),
      ),
    }),
})
