/**
 * Abreviatura de 3 caracteres para el círculo de cada contrato.
 * Con número: primera letra + número ("ANEC 41" → "A41").
 * Sin número: primeras tres letras ("GAFTA" → "GAF").
 */
export function contractAbbreviation(code: string): string {
  const letters = code.replace(/[^A-Za-z]/g, "").toUpperCase();
  const digits = code.replace(/\D/g, "");
  if (digits) return (letters.slice(0, 1) + digits).slice(0, 3);
  return letters.slice(0, 3);
}
