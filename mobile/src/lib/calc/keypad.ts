/**
 * Qué pasa con el número escrito cuando se toca una tecla del teclado de Calcular.
 * El número se guarda como texto ("11.5") para respetar lo que escribe el perito,
 * por ejemplo el separador decimal al final mientras todavía no puso los decimales.
 * Se guarda siempre con punto; en pantalla se muestra con la coma o el punto del idioma.
 */
export type TypingKey =
  | "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "00"
  | "decimal" | "back" | "clear";

/** Límites para que el número entre en pantalla */
const MAX_INT_DIGITS = 9;
const MAX_DECIMALS = 4;

export function applyKey(raw: string, key: TypingKey): string {
  if (key === "clear") return "";
  if (key === "back") return raw.slice(0, -1);
  if (key === "decimal") {
    if (raw.includes(".")) return raw;
    return (raw || "0") + ".";
  }

  // Números: de a uno (o dos con "00")
  let next = raw;
  for (const digit of key) {
    const [int, dec] = next.split(".");
    if (dec !== undefined) {
      if (dec.length >= MAX_DECIMALS) break;
      next += digit;
    } else if (int === "0" || int === "") {
      next = digit; // sin ceros adelante
    } else {
      if (int.length >= MAX_INT_DIGITS) break;
      next += digit;
    }
  }
  return next;
}
