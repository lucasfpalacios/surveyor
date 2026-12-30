/**
 * Las tres herramientas de la pantalla Calcular, y cuál conviene abrir para cada grano.
 */
export type CalcTool = "sss" | "ph" | "unidades";

/** Soja y girasol usan TC / SSS; el resto, peso hectolítrico */
export function toolForGrain(grainId: string): CalcTool {
  return grainId === "soja" || grainId === "girasol" ? "sss" : "ph";
}

export function isCalcTool(value: unknown): value is CalcTool {
  return value === "sss" || value === "ph" || value === "unidades";
}
