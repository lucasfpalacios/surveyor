/**
 * Peso hectolítrico: kg/hl (Argentina) ⇄ lb/bushel (Estados Unidos).
 * Se usa el bushel de Winchester (EE. UU.): 1 lb/bushel = 1,2872 kg/hl.
 */
export const KG_HL_PER_LB_BU = 1.2872;

export function lbPerBuToKgPerHl(lbPerBu: number): number {
  return lbPerBu * KG_HL_PER_LB_BU;
}

export function kgPerHlToLbPerBu(kgPerHl: number): number {
  return kgPerHl / KG_HL_PER_LB_BU;
}

export type TestWeightUnit = "kg_hl" | "lb_bu";

/** Cuántos kg/hl vale 1 de cada unidad */
const inKgPerHl: Record<TestWeightUnit, number> = { kg_hl: 1, lb_bu: KG_HL_PER_LB_BU };

export function convertTestWeight(value: number, from: TestWeightUnit, to: TestWeightUnit) {
  return (value * inKgPerHl[from]) / inKgPerHl[to];
}
