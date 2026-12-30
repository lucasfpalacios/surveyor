/**
 * Conversor de unidades de peso (masa).
 * Todo se pasa a kilos y de kilos a la unidad pedida.
 *
 * El bushel es una medida de volumen; para granos se usa su peso convenido,
 * que cambia según el grano (soja y trigo 60 lb, maíz y sorgo 56 lb, cebada 48 lb).
 */
export type MassUnit =
  | "t"
  | "kg"
  | "lb"
  | "short_ton"
  | "long_ton"
  | "bu_soja"
  | "bu_trigo"
  | "bu_maiz"
  | "bu_sorgo"
  | "bu_cebada";

/** Cuántos kilos pesa 1 de cada unidad */
export const KG_PER_UNIT: Record<MassUnit, number> = {
  t: 1000,
  kg: 1,
  lb: 0.45359237,
  short_ton: 907.18474, // tonelada corta (EE. UU.), 2000 lb
  long_ton: 1016.0469088, // tonelada larga (Reino Unido), 2240 lb
  bu_soja: 27.2155422, // 60 lb
  bu_trigo: 27.2155422, // 60 lb
  bu_maiz: 25.4011727, // 56 lb
  bu_sorgo: 25.4011727, // 56 lb
  bu_cebada: 21.7724338, // 48 lb
};

export function convert(value: number, from: MassUnit, to: MassUnit): number {
  return (value * KG_PER_UNIT[from]) / KG_PER_UNIT[to];
}
