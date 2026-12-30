/**
 * Números según el idioma:
 * - español y portugués: coma decimal y punto de miles → "2.204,62"
 * - inglés: punto decimal y coma de miles → "2,204.62"
 * Sin ceros de más al final: 5 → "5" · 1.5 → "1,5" (o "1.5" en inglés).
 */
import type { Lang } from "@/i18n/types";

type Separators = { decimal: string; thousands: string };

function separators(lang: Lang): Separators {
  return lang === "en" ? { decimal: ".", thousands: "," } : { decimal: ",", thousands: "." };
}

/** El separador decimal del idioma: "," o "." (para la tecla del teclado) */
export function decimalSeparator(lang: Lang): string {
  return separators(lang).decimal;
}

/** Separa los miles: "2204" → "2.204" (o "2,204") */
function groupThousands(digits: string, thousands: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, thousands);
}

/**
 * Resultado de una cuenta, con miles y decimales del idioma.
 * `max` = decimales como máximo; `min` = decimales fijos (se quitan los ceros que sobran).
 * formatDecimal(2204.6226, "es", { max: 2 }) → "2.204,62"
 */
export function formatDecimal(
  value: number,
  lang: Lang,
  { max = 4, min = 0 }: { max?: number; min?: number } = {},
): string {
  if (!Number.isFinite(value)) return "—";
  const sep = separators(lang);
  const [int, dec = ""] = Math.abs(value).toFixed(max).split(".");
  let decimals = dec;
  while (decimals.length > min && decimals.endsWith("0")) decimals = decimals.slice(0, -1);
  const sign = value < 0 && Number(`${int}.${decimals || 0}`) !== 0 ? "−" : "";
  return `${sign}${groupThousands(int, sep.thousands)}${decimals ? sep.decimal + decimals : ""}`;
}

/** Un número de la norma (hasta 3 decimales): 13.5 → "13,5" */
export function formatNumber(value: number, lang: Lang): string {
  return formatDecimal(value, lang, { max: 3 });
}

/** Un valor con su unidad: "5 %", "72 kg/hl" */
export function formatValue(value: number, unit: string, lang: Lang): string {
  return unit ? `${formatNumber(value, lang)} ${unit}` : formatNumber(value, lang);
}

/**
 * Lo que se está escribiendo con el teclado, con los separadores del idioma.
 * Internamente se guarda con punto: "2204.5" → "2.204,5" (es) o "2,204.5" (en).
 */
export function formatTyped(raw: string, lang: Lang): string {
  const sep = separators(lang);
  if (!raw) return "0";
  const [int, dec] = raw.split(".");
  return groupThousands(int || "0", sep.thousands) + (dec !== undefined ? sep.decimal + dec : "");
}

/** Texto del teclado → número: "11.5" → 11.5 */
export function parseTyped(raw: string): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : 0;
}

/** Fecha y hora en el formato de cada idioma: "30/12/2026, 10:45" */
export function formatDateTime(date: Date, lang: Lang): string {
  const locale = lang === "en" ? "en-US" : lang === "pt" ? "pt-BR" : "es-AR";
  try {
    return date.toLocaleString(locale, { dateStyle: "short", timeStyle: "short" });
  } catch {
    // Si el teléfono no sabe formatear fechas por idioma
    return date.toISOString().slice(0, 16).replace("T", " ");
  }
}
