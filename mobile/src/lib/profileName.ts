/**
 * Reglas del nombre del perito (las mismas que controla el servidor).
 */

/** Largo máximo del nombre, en letras */
export const NAME_MAX = 80;

export type NameCheck =
  | { ok: true; name: string }
  | { ok: false; reason: "empty" | "tooLong" };

/** Quita los espacios de los costados y revisa que no quede vacío ni sea muy largo */
export function checkName(raw: string): NameCheck {
  const name = raw.trim();
  if (name === "") return { ok: false, reason: "empty" };
  // Se cuentan letras, no bytes (igual que el servidor): "é" vale una
  if (Array.from(name).length > NAME_MAX) return { ok: false, reason: "tooLong" };
  return { ok: true, name };
}

/**
 * Iniciales para el círculo cuando no hay foto: primera letra del primer
 * y del último nombre. "Kevin Pérez" → "KP", "ana" → "A", "" → null.
 */
export function initialsOf(fullName: string | null | undefined): string | null {
  const words = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  const first = Array.from(words[0])[0];
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : "";
  return (first + last).toLocaleUpperCase();
}
