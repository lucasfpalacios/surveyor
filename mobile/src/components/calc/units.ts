/**
 * Las unidades que se pueden elegir en Calcular.
 * Sus nombres en pantalla están en los textos de cada idioma (calc.units).
 */
import type { TFunction } from "i18next";

import type { es } from "@/i18n/es";
import { convertTestWeight, type TestWeightUnit } from "@/lib/calc/testWeight";
import { convert, type MassUnit } from "@/lib/calc/units";

/** Todas las unidades que tienen nombre en los textos */
export type UnitKey = keyof typeof es.calc.units;

export type ConverterConfig<U extends UnitKey> = {
  options: U[];
  convert: (value: number, from: U, to: U) => number;
  /** Decimales del resultado, como máximo */
  decimals: number;
};

export const testWeightConfig: ConverterConfig<TestWeightUnit> = {
  options: ["kg_hl", "lb_bu"],
  convert: convertTestWeight,
  decimals: 2,
};

export const massConfig: ConverterConfig<MassUnit> = {
  options: [
    "t",
    "kg",
    "lb",
    "short_ton",
    "long_ton",
    "bu_soja",
    "bu_trigo",
    "bu_maiz",
    "bu_sorgo",
    "bu_cebada",
  ],
  convert,
  decimals: 4,
};

/** Unidad de partida para el conversor de peso: el bushel del grano, si tiene */
export function defaultMassFrom(grainId: string): MassUnit {
  const bushel = `bu_${grainId}`;
  return massConfig.options.some((o) => o === bushel) ? (bushel as MassUnit) : "t";
}

/** Nombre corto (el del chip): "kg/hl", "bu soja" */
export function shortName(t: TFunction, unit: UnitKey): string {
  return t(`calc.units.${unit}.short`);
}

/** Nombre completo (el de la lista): "Kilos por hectolitro" */
export function fullName(t: TFunction, unit: UnitKey): string {
  return t(`calc.units.${unit}.name`);
}
