/**
 * La norma de un grano: sus valores (por grado, o base y tolerancia) y sus rubros.
 *
 * Igual que con los granos del Inicio, se guarda una copia por grano en el
 * dispositivo: la pantalla abre sin señal con lo último descargado.
 * Los textos vienen en los tres idiomas (_es, _en, _pt); se elige al mostrarlos.
 */
import { useCallback } from "react";

import type { Texts } from "@/i18n/localized";
import { useCached } from "@/lib/cached";
import { photoUrlFor, type StandardKind } from "@/lib/commodities";
import { supabase } from "@/lib/supabase";

/** "v2": la copia guardada antes de los tres idiomas se descarta */
const cacheKey = (commodityId: string) => `surveyor.standard.v2.${commodityId}`;

export type LimitKind = "min" | "max" | "base" | "tolerance";

/**
 * Un valor de la norma, ej. "Granos dañados, grado 2: máximo 5 %".
 * label_*: el nombre del rubro, o el texto cargado en la norma (ej. "Humedad").
 */
export type Limit = Texts<"label"> & {
  /** Rubro al que corresponde, o null si es un valor suelto (ej. humedad) */
  factorId: number | null;
  grade: number | null;
  kind: LimitKind;
  value: number;
  unit: string;
  order: number;
};

/** Un subrubro, ej. "Fermentados" dentro de "Granos dañados" */
export type SubFactor = Texts<"name"> &
  Texts<"description"> & {
    id: number;
    photoUrl: string | null;
  };

/** Un rubro y sus subrubros (si tiene) */
export type Factor = SubFactor & { children: SubFactor[] };

export type StandardData = Texts<"name"> & {
  commodityId: string;
  colorBg: string;
  colorInk: string;
  /** null si el grano todavía no tiene norma cargada */
  standard:
    | (Texts<"note"> & {
        code: string;
        resolution: string | null;
        kind: StandardKind;
        limits: Limit[];
      })
    | null;
  factors: Factor[];
};

export type { CachedStatus as StandardStatus } from "@/lib/cached";

type FactorRow = Texts<"name"> &
  Texts<"description"> & {
    id: number;
    parent_id: number | null;
    photo_path: string | null;
    sort_order: number;
  };

type LimitRow = Texts<"label"> & {
  factor_id: number | null;
  grade: number | null;
  kind: LimitKind;
  value: number | string;
  unit: string;
  sort_order: number;
};

type CommodityRow = Texts<"name"> & {
  id: string;
  color_bg: string;
  color_ink: string;
  standards: (Texts<"note"> & {
    code: string;
    resolution: string | null;
    kind: StandardKind;
    standard_limits: LimitRow[];
  })[];
};

/** Arma el árbol: cada rubro con sus subrubros, en orden */
function buildFactors(rows: FactorRow[]): Factor[] {
  const sorted = [...rows].sort((a, b) => a.sort_order - b.sort_order);
  const toSub = (r: FactorRow): SubFactor => ({
    id: r.id,
    name_es: r.name_es,
    name_en: r.name_en,
    name_pt: r.name_pt,
    description_es: r.description_es,
    description_en: r.description_en,
    description_pt: r.description_pt,
    photoUrl: photoUrlFor(r.photo_path),
  });
  return sorted
    .filter((r) => r.parent_id === null)
    .map((r) => ({
      ...toSub(r),
      children: sorted.filter((c) => c.parent_id === r.id).map(toSub),
    }));
}

/** Nombre de un valor: si es de un rubro, el nombre del rubro; si no, su propio texto */
function limitLabels(l: LimitRow, factors: Map<number, FactorRow>): Texts<"label"> {
  const f = l.factor_id !== null ? factors.get(l.factor_id) : undefined;
  if (!f) return { label_es: l.label_es, label_en: l.label_en, label_pt: l.label_pt };
  return { label_es: f.name_es, label_en: f.name_en, label_pt: f.name_pt };
}

/**
 * Descarga la norma del servidor.
 * Si no hay señal, lanza un error; si el grano no existe, devuelve null.
 */
async function fetchStandard(commodityId: string): Promise<StandardData | null> {
  const [commodity, factors] = await Promise.all([
    supabase
      .from("commodities")
      .select(
        "id, name_es, name_en, name_pt, color_bg, color_ink, standards(code, resolution, kind, note_es, note_en, note_pt, standard_limits(factor_id, label_es, label_en, label_pt, grade, kind, value, unit, sort_order))",
      )
      .eq("id", commodityId)
      .maybeSingle(),
    supabase
      .from("factors")
      .select(
        "id, parent_id, name_es, name_en, name_pt, description_es, description_en, description_pt, photo_path, sort_order",
      )
      .eq("commodity_id", commodityId),
  ]);

  if (commodity.error) throw commodity.error;
  if (factors.error) throw factors.error;
  if (!commodity.data) return null;

  const row = commodity.data as CommodityRow;
  const factorRows = (factors.data ?? []) as FactorRow[];
  const byId = new Map(factorRows.map((f) => [f.id, f]));
  const first = row.standards?.[0];

  return {
    commodityId: row.id,
    name_es: row.name_es,
    name_en: row.name_en,
    name_pt: row.name_pt,
    colorBg: row.color_bg,
    colorInk: row.color_ink,
    standard: first
      ? {
          code: first.code,
          resolution: first.resolution,
          kind: first.kind,
          note_es: first.note_es,
          note_en: first.note_en,
          note_pt: first.note_pt,
          limits: first.standard_limits
            .map((l) => ({
              ...limitLabels(l, byId),
              factorId: l.factor_id,
              grade: l.grade,
              kind: l.kind,
              value: Number(l.value),
              unit: l.unit,
              order: l.sort_order,
            }))
            .sort((a, b) => a.order - b.order),
        }
      : null,
    factors: buildFactors(factorRows),
  };
}

export function useStandard(commodityId: string) {
  const fetcher = useCallback(() => fetchStandard(commodityId), [commodityId]);
  return useCached<StandardData>(cacheKey(commodityId), fetcher);
}
