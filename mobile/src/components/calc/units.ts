/**
 * Las unidades que se pueden elegir en Calcular, con sus nombres en pantalla.
 */
import { convertTestWeight, type TestWeightUnit } from "@/lib/calc/testWeight";
import { convert, type MassUnit } from "@/lib/calc/units";

export type UnitOption<U extends string> = {
  value: U;
  /** Lo que va en el chip: "kg/hl" */
  short: string;
  /** Nombre completo en la lista: "Kilos por hectolitro" */
  name: string;
};

export type ConverterConfig<U extends string> = {
  options: UnitOption<U>[];
  convert: (value: number, from: U, to: U) => number;
  /** Decimales del resultado, como máximo */
  decimals: number;
};

export const testWeightConfig: ConverterConfig<TestWeightUnit> = {
  options: [
    { value: "kg_hl", short: "kg/hl", name: "Kilos por hectolitro" },
    { value: "lb_bu", short: "lb/bushel", name: "Libras por bushel" },
  ],
  convert: convertTestWeight,
  decimals: 2,
};

export const massConfig: ConverterConfig<MassUnit> = {
  options: [
    { value: "t", short: "t", name: "Tonelada" },
    { value: "kg", short: "kg", name: "Kilo" },
    { value: "lb", short: "lb", name: "Libra" },
    { value: "short_ton", short: "t corta", name: "Tonelada corta (EE. UU., 2.000 lb)" },
    { value: "long_ton", short: "t larga", name: "Tonelada larga (R. Unido, 2.240 lb)" },
    { value: "bu_soja", short: "bu soja", name: "Bushel de soja (60 lb)" },
    { value: "bu_trigo", short: "bu trigo", name: "Bushel de trigo (60 lb)" },
    { value: "bu_maiz", short: "bu maíz", name: "Bushel de maíz (56 lb)" },
    { value: "bu_sorgo", short: "bu sorgo", name: "Bushel de sorgo (56 lb)" },
    { value: "bu_cebada", short: "bu cebada", name: "Bushel de cebada (48 lb)" },
  ],
  convert,
  decimals: 4,
};

/** Unidad de partida para el conversor de peso: el bushel del grano, si tiene */
export function defaultMassFrom(grainId: string): MassUnit {
  const bushel = `bu_${grainId}`;
  return massConfig.options.some((o) => o.value === bushel) ? (bushel as MassUnit) : "t";
}

export function shortName<U extends string>(config: ConverterConfig<U>, unit: U) {
  return config.options.find((o) => o.value === unit)?.short ?? unit;
}
