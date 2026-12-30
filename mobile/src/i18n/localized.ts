/**
 * Contenido de la base de datos en el idioma elegido.
 * Cada texto viene en tres columnas (ej. name_es, name_en, name_pt).
 * Si el del idioma elegido está vacío, se usa el español.
 */
import type { Lang } from "./types";

/** Una fila que tiene el campo `F` en los tres idiomas */
export type Localizable<F extends string> = { [K in `${F}_${Lang}`]: string | null | undefined };

export function localized<F extends string>(row: Localizable<F>, field: F, lang: Lang): string {
  const value = row[`${field}_${lang}` as keyof Localizable<F>];
  if (value && value.trim()) return value;
  return row[`${field}_es` as keyof Localizable<F>] ?? "";
}

/** Un texto en los tres idiomas, como viene de la base: name_es, name_en, name_pt */
export type Texts<F extends string> = { [K in `${F}_${Lang}`]: string };
