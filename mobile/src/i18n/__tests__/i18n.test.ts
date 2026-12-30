/**
 * Pruebas de idiomas: que no falten textos y que el contenido sin traducir
 * se muestre en español.
 */
import { describe, expect, test } from "@jest/globals";
import { createInstance } from "i18next";

import { en } from "../en";
import { es } from "../es";
import { localized } from "../localized";
import { pt } from "../pt";

/** Todas las claves de un objeto de textos: "common.retry", "nav.home"... */
function keys(obj: object, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    typeof v === "object" && v !== null ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

describe("textos de la app", () => {
  test("cada texto en español existe en inglés y en portugués", () => {
    const base = keys(es).sort();
    expect(keys(en).sort()).toEqual(base);
    expect(keys(pt).sort()).toEqual(base);
  });

  test("ningún texto quedó vacío", () => {
    for (const dict of [es, en, pt]) {
      const empty = keys(dict).filter((k) => {
        const value = k.split(".").reduce<unknown>((o, part) => (o as Record<string, unknown>)[part], dict);
        return typeof value !== "string" || value.trim() === "";
      });
      expect(empty).toEqual([]);
    }
  });
});

describe("contenido de la base en cada idioma", () => {
  const row = { name_es: "Maíz", name_en: "Corn", name_pt: "" };

  test("usa el idioma elegido cuando está cargado", () => {
    expect(localized(row, "name", "en")).toBe("Corn");
    expect(localized(row, "name", "es")).toBe("Maíz");
  });

  test("si falta la traducción, muestra el español", () => {
    expect(localized(row, "name", "pt")).toBe("Maíz");
    expect(localized({ name_es: "Soja", name_en: "   ", name_pt: null }, "name", "en")).toBe("Soja");
    expect(localized({ name_es: "Soja", name_en: undefined, name_pt: null }, "name", "pt")).toBe("Soja");
  });
});

describe("i18next con los textos de la app", () => {
  test("reemplaza valores y cambia de idioma", async () => {
    const i18n = createInstance();
    await i18n.init({
      resources: { es: { translation: es }, en: { translation: en }, pt: { translation: pt } },
      lng: "es",
      fallbackLng: "es",
      interpolation: { escapeValue: false },
    });
    expect(i18n.t("standard.grade", { grade: 2 })).toBe("Grado 2");
    await i18n.changeLanguage("en");
    expect(i18n.t("standard.grade", { grade: 2 })).toBe("Grade 2");
    expect(i18n.t("standard.tabs.factors")).toBe("Grading factors");
    await i18n.changeLanguage("pt");
    expect(i18n.t("standard.tabs.factors")).toBe("Defeitos");
  });
});
