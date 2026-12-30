/**
 * Tal cual (TC) a sustancia seca (SSS).
 *
 * Un análisis "tal cual" incluye el agua del grano. Para expresarlo sobre
 * sustancia seca se saca la humedad:
 *   SSS = TC × 100 / (100 − humedad)
 * Ej.: 11,5 % tal cual con 14 % de humedad → 13,37 % sobre sustancia seca.
 */
export function dryMatter(asIs: number, moisture: number): number | null {
  // Sin valores negativos, y la humedad tiene que ser menor a 100 %
  if (asIs < 0 || moisture < 0 || moisture >= 100) return null;
  if (!Number.isFinite(asIs) || !Number.isFinite(moisture)) return null;
  return (asIs * 100) / (100 - moisture);
}
