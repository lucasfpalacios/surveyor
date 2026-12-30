/**
 * Muestreo: cuántas tomas de incremento hacen falta para un lote.
 *   tomas = lote (t) / toneladas por incremento, redondeado hacia arriba
 * Ej.: 30.100 t con un incremento cada 500 t → 61 tomas (la fracción también se muestrea).
 */
export function samplingIncrements(lotTonnes: number, tonnesPerIncrement: number): number | null {
  if (!Number.isFinite(lotTonnes) || !Number.isFinite(tonnesPerIncrement)) return null;
  // El lote tiene que tener peso y el incremento tiene que ser mayor a cero
  if (lotTonnes <= 0 || tonnesPerIncrement <= 0) return null;
  return Math.ceil(lotTonnes / tonnesPerIncrement);
}
