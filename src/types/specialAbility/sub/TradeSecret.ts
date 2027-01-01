import * as DB from "tsondb/schema/dsl"
import { name_in_library } from "../../_Activatable.js"
import {
  AdventurePointsDependingOnActiveInstances,
  FixedAdventurePointsValue,
} from "../../_ActivatableAdventurePointsValue.js"
import { TradeSecretSelectOptionCategory } from "../../_ActivatableSelectOptionCategory.js"
import { explicit_select_options } from "../../_ActivatableSelectOptions.js"
import { ArmorIdentifier } from "../../_Identifier.ts"
import { PlainGeneralPrerequisites } from "../../_Prerequisite.js"
import { ItemMaterialCategory } from "../../equipment/item/ItemMaterial.ts"
import { NestedTranslationMap } from "../../Locale.js"
import { Errata } from "../../source/_Erratum.js"
import { src } from "../../source/_PublicationRef.js"

export const TradeSecret = DB.Entity(import.meta.url, {
  name: "TradeSecret",
  namePlural: "TradeSecrets",
  type: () =>
    DB.Object({
      select_options: DB.Optional({
        comment: `Definitions for possible options for the activatable entry.

      Note that this is only a full definition of options for simple logic that can be made explicit using the more detailed configuration for both derived categories and explicit options. There are quite a few entries whose option logic cannot be fully represented here, so that it needs to be implemented manually.`,
        type: DB.IncludeIdentifier(TradeSecretSelectOptions),
      }),
      explicit_select_options,
      ap_value: DB.Required({
        comment: "The trade secret’s adventure point value",
        type: DB.IncludeIdentifier(TradeSecretAdventurePointsValue),
      }),
      is_secret_knowledge: DB.Required({
        comment: "Is this trade secret considered secret knowledge?",
        type: DB.Boolean(),
      }),
      craftingTechnique: DB.Optional({
        comment:
          "Structured crafting technique modifiers if this trade secret defines a weapon or armor crafting technique (KdS S. 172).",
        type: DB.IncludeIdentifier(CraftingTechniqueProperties),
      }),
      prerequisites: DB.Optional({
        type: DB.IncludeIdentifier(PlainGeneralPrerequisites),
      }),
      src,
      translations: NestedTranslationMap(
        DB.Required,
        "TradeSecret",
        DB.Object({
          name: DB.Required({
            comment: "The trade secret’s name.",
            type: DB.String({ minLength: 1 }),
          }),
          name_in_library,
          description: DB.Optional({
            comment: "The description of the trade secret.",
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
})

const TradeSecretSelectOptions = DB.TypeAlias(import.meta.url, {
  name: "TradeSecretSelectOptions",
  comment: `Definitions for possible options for the activatable entry. They can either be derived from entry categories or be defined explicitly. Both can happen as well, but if there is an explicitly defined select option and a derived select option has the same identifier (which may only happen if skill or combat technique identifiers are used for explicit select options), the explicit definition overwrites the derived option.

Note that this is only a full definition of options for simple logic that can be made explicit using the more detailed configuration for both derived categories and explicit options. There are quite a few entries whose option logic cannot be fully represented here, so that it needs to be implemented manually.`,
  type: () =>
    DB.Object(
      {
        derived: DB.Optional({
          comment: `An entry category with optional further configuration. All available entries from the specified categories will be included as separate select options. You can also specify a set of groups that should only be included. Groups not mentioned will be excluded then.`,
          type: DB.IncludeIdentifier(TradeSecretSelectOptionCategory),
        }),
      },
      { minProperties: 1 },
    ),
})

const TradeSecretAdventurePointsValue = DB.Enum(import.meta.url, {
  name: "TradeSecretAdventurePointsValue",
  values: () => ({
    Fixed: DB.EnumCase({ type: DB.IncludeIdentifier(FixedAdventurePointsValue) }),
    DependingOnActiveInstances: DB.EnumCase({
      type: DB.IncludeIdentifier(AdventurePointsDependingOnActiveInstances),
    }),
  }),
})

const CraftingTechniqueTarget = DB.Enum(import.meta.url, {
  name: "CraftingTechniqueTarget",
  values: () => ({
    Weapon: DB.EnumCase({ type: null }),
    Armor: DB.EnumCase({ type: null }),
  }),
})

const CraftingTechniqueProperties = DB.TypeAlias(import.meta.url, {
  name: "CraftingTechniqueProperties",
  type: () =>
    DB.Object({
      target: DB.Required({
        type: DB.IncludeIdentifier(CraftingTechniqueTarget),
      }),
      allowedMaterialCategories: DB.Optional({
        type: DB.Array(DB.IncludeIdentifier(ItemMaterialCategory), {
          minItems: 1,
          uniqueItems: true,
        }),
      }),
      allowedBaseArmor: DB.Optional({
        comment:
          "Optional restriction to specific base Armor types (e.g. Kettenrüstung for Filigranes Kettenknüpfen).",
        type: DB.Array(ArmorIdentifier(), { minItems: 1, uniqueItems: true }),
      }),
      checkModifier: DB.Required({
        type: DB.Integer(),
      }),
      intervalFactor: DB.Required({
        type: DB.Float({ minimum: { value: 0, isExclusive: true } }),
      }),
      damagePointsModifier: DB.Optional({
        type: DB.Integer(),
      }),
      breakingPointModifier: DB.Optional({
        type: DB.Integer(),
      }),
      sturdinessModifier: DB.Optional({
        type: DB.Integer(),
      }),
      ignoreInitiativePenalty: DB.Optional({
        type: DB.Boolean(),
      }),
      translations: NestedTranslationMap(
        DB.Optional,
        "CraftingTechniqueProperties",
        DB.Object({
          note: DB.Required({
            type: DB.String({ minLength: 1, markdown: "inline" }),
          }),
        }),
      ),
    }),
})
