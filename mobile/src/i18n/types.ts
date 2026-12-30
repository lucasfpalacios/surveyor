/**
 * Forma de los textos: la misma de es.ts, pero con cualquier texto en cada clave.
 * Así, si a en.ts o pt.ts le falta una clave, TypeScript lo marca.
 */
import type { es } from "./es";

type Strings<T> = { [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

export type Messages = Strings<typeof es>;

export type Lang = "es" | "en" | "pt";

export const LANGS: Lang[] = ["es", "en", "pt"];

/** Nombre de cada idioma escrito en ese idioma (no se traduce) */
export const LANG_NAMES: Record<Lang, string> = {
  es: "Español",
  en: "English",
  pt: "Português",
};

export function isLang(value: unknown): value is Lang {
  return value === "es" || value === "en" || value === "pt";
}
