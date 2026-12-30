/**
 * Idiomas de la app: español, inglés y portugués.
 *
 * Idioma inicial:
 * 1. El que eligió la persona (queda guardado en el teléfono).
 * 2. Si no eligió, el del teléfono, si es español, inglés o portugués.
 * 3. Si no, español.
 */
import { getLocales } from "expo-localization";
import { createInstance } from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";

import { en } from "./en";
import { es } from "./es";
import { pt } from "./pt";
import { readStoredLanguage, storeLanguage } from "./storage";
import { isLang, type Lang } from "./types";

export { localized } from "./localized";
export { LANG_NAMES, LANGS, isLang, type Lang } from "./types";

function deviceLanguage(): Lang | null {
  try {
    const code = getLocales()[0]?.languageCode;
    return isLang(code) ? code : null;
  } catch {
    return null;
  }
}

function initialLanguage(): Lang {
  const stored = readStoredLanguage();
  if (isLang(stored)) return stored;
  return deviceLanguage() ?? "es";
}

// Instancia propia de la app (react-i18next la toma al registrarse con `use`)
const i18n = createInstance();

i18n.use(initReactI18next).init({
  resources: {
    es: { translation: es },
    en: { translation: en },
    pt: { translation: pt },
  },
  lng: initialLanguage(),
  fallbackLng: "es",
  // Los textos ya vienen listos: React se encarga de mostrarlos de forma segura
  interpolation: { escapeValue: false },
  // Todo está en el código: se puede arrancar sin esperar
  initAsync: false,
});

/** Cambia el idioma de toda la app y lo deja guardado */
export function setLanguage(lang: Lang) {
  storeLanguage(lang);
  i18n.changeLanguage(lang);
}

/** Textos (`t`) e idioma actual (`lang`) para usar en pantallas y componentes */
export function useLang() {
  const { t, i18n: instance } = useTranslation();
  const lang: Lang = isLang(instance.language) ? instance.language : "es";
  return { t, lang };
}

export default i18n;
