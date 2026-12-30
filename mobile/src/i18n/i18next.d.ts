/**
 * Le dice a TypeScript qué textos existen, así `t("clave")` marca error
 * si la clave no está en es.ts.
 */
import "i18next";

import type { es } from "./es";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: { translation: typeof es };
  }
}
