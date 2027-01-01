import * as DB from "tsondb/schema/dsl"
import { NestedTranslationMap } from "../../Locale.ts"
import { Errata } from "../../source/_Erratum.ts"
import { src } from "../../source/_PublicationRef.ts"

export const ItemImprovement = DB.Entity(import.meta.url, {
  name: "ItemImprovement",
  namePlural: "ItemImprovements",
  type: () =>
    DB.Object({
      target: DB.Required({
        comment: "Whether this improvement applies to weapons or armor (KdS S. 174–175).",
        type: DB.IncludeIdentifier(ItemImprovementTarget),
      }),
      checkModifier: DB.Required({
        comment: "Modifier to the crafting check (usually negative).",
        type: DB.Integer(),
      }),
      intervalFactor: DB.Required({
        comment: "Factor applied to the crafting interval (e.g. 1.5, 2, 3, 4, 5).",
        type: DB.Float({ minimum: { value: 0, isExclusive: true } }),
      }),
      maxCount: DB.Optional({
        comment:
          "Maximum number of times this improvement may be applied to a single item (default 2; 1 for +1 PA and +1 RS).",
        type: DB.Integer({ minimum: 1 }),
      }),
      modifications: DB.Required({
        type: DB.IncludeIdentifier(ItemImprovementModifications),
      }),
      src,
      translations: NestedTranslationMap(
        DB.Required,
        "ItemImprovement",
        DB.Object({
          name: DB.Required({
            comment: "The improvement's name.",
            type: DB.String({ minLength: 1 }),
          }),
          note: DB.Optional({
            comment: "Additional rules notes.",
            type: DB.String({ minLength: 1, markdown: "inline" }),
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

const ItemImprovementTarget = DB.Enum(import.meta.url, {
  name: "ItemImprovementTarget",
  values: () => ({
    Weapon: DB.EnumCase({ type: null }),
    Armor: DB.EnumCase({ type: null }),
  }),
})

const ItemImprovementModifications = DB.TypeAlias(import.meta.url, {
  name: "ItemImprovementModifications",
  type: () =>
    DB.Object(
      {
        attackModifier: DB.Optional({
          type: DB.Integer(),
        }),
        parryModifier: DB.Optional({
          type: DB.Integer(),
        }),
        damagePoints: DB.Optional({
          type: DB.Integer(),
        }),
        rangePercent: DB.Optional({
          type: DB.Integer(),
        }),
        breakingPointRating: DB.Optional({
          type: DB.Integer(),
        }),
        protection: DB.Optional({
          type: DB.Integer(),
        }),
        ignoreSpeedPenalty: DB.Optional({
          type: DB.Boolean(),
        }),
        ignoreInitiativePenalty: DB.Optional({
          type: DB.Boolean(),
        }),
        sturdinessRating: DB.Optional({
          type: DB.Integer(),
        }),
      },
      { minProperties: 1 },
    ),
})
