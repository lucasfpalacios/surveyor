/**
 * Dónde se guarda el idioma elegido (en el teléfono).
 */
import "expo-sqlite/localStorage/install";

const KEY = "surveyor.language";

export function readStoredLanguage(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function storeLanguage(lang: string) {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // Sin almacenamiento: el idioma vale hasta cerrar la app
  }
}
