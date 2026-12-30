/**
 * Dónde se guarda el idioma elegido (versión web: el almacenamiento del navegador).
 */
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
    // En el servidor web no hay almacenamiento
  }
}
