/**
 * Números como se escriben en español: coma decimal y sin ceros de más.
 * 5 → "5" · 1.5 → "1,5" · 13.5 → "13,5"
 */
export function formatNumber(value: number): string {
  // Hasta 3 decimales, y se quitan los ceros del final
  const text = String(Number(value.toFixed(3)));
  return text.replace(".", ",");
}

/** Un valor con su unidad: "5 %", "72 kg/hl" */
export function formatValue(value: number, unit: string): string {
  return unit ? `${formatNumber(value)} ${unit}` : formatNumber(value);
}
