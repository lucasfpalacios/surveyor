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

/** Separa los miles con punto: "2204" → "2.204" */
function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/**
 * Resultado de una cuenta: miles con punto, coma decimal.
 * `max` = decimales como máximo; `min` = decimales fijos (se quitan los ceros que sobran).
 * 2204.6226 → "2.204,6226" · formatDecimal(13.372, { max: 2, min: 2 }) → "13,37"
 */
export function formatDecimal(value: number, { max = 4, min = 0 } = {}): string {
  if (!Number.isFinite(value)) return "—";
  const [int, dec = ""] = Math.abs(value).toFixed(max).split(".");
  let decimals = dec;
  while (decimals.length > min && decimals.endsWith("0")) decimals = decimals.slice(0, -1);
  const sign = value < 0 && Number(`${int}.${decimals || 0}`) !== 0 ? "−" : "";
  return `${sign}${groupThousands(int)}${decimals ? `,${decimals}` : ""}`;
}

/** Lo que se está escribiendo con el teclado, con los miles separados: "2204,5" → "2.204,5" */
export function formatTyped(raw: string): string {
  if (!raw) return "0";
  const [int, dec] = raw.split(",");
  return groupThousands(int || "0") + (dec !== undefined ? `,${dec}` : "");
}

/** Texto del teclado → número: "11,5" → 11.5 */
export function parseTyped(raw: string): number {
  const n = Number(raw.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}
