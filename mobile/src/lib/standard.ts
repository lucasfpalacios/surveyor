/**
 * La norma de un grano: sus valores (por grado, o base y tolerancia) y sus rubros.
 *
 * Igual que con los granos del Inicio, se guarda una copia por grano en el
 * dispositivo: la pantalla abre sin señal con lo último descargado.
 */
import { useCallback, useEffect, useState } from "react";

import { photoUrlFor, type StandardKind } from "@/lib/commodities";
import { supabase } from "@/lib/supabase";

const cacheKey = (commodityId: string) => `surveyor.standard.${commodityId}`;

export type LimitKind = "min" | "max" | "base" | "tolerance";

/** Un valor de la norma, ej. "Granos dañados, grado 2: máximo 5 %" */
export type Limit = {
  /** Rubro al que corresponde, o null si es un valor suelto (ej. humedad) */
  factorId: number | null;
  /** Nombre a mostrar: el del rubro o el texto cargado en la norma */
  label: string;
  grade: number | null;
  kind: LimitKind;
  value: number;
  unit: string;
  order: number;
};

/** Un subrubro, ej. "Fermentados" dentro de "Granos dañados" */
export type SubFactor = {
  id: number;
  name: string;
  description: string;
  photoUrl: string | null;
};

/** Un rubro y sus subrubros (si tiene) */
export type Factor = SubFactor & { children: SubFactor[] };

export type StandardData = {
  commodityId: string;
  commodityName: string;
  colorBg: string;
  colorInk: string;
  /** null si el grano todavía no tiene norma cargada */
  standard: {
    code: string;
    resolution: string | null;
    kind: StandardKind;
    note: string;
    limits: Limit[];
  } | null;
  factors: Factor[];
};

/**
 * - loading: todavía no hay nada para mostrar
 * - fresh: recién descargado
 * - cached: sin señal, se muestra lo guardado
 * - error: sin señal y sin nada guardado
 */
export type StandardStatus = "loading" | "fresh" | "cached" | "error";

type FactorRow = {
  id: number;
  parent_id: number | null;
  name_es: string;
  description_es: string;
  photo_path: string | null;
  sort_order: number;
};

type LimitRow = {
  factor_id: number | null;
  label_es: string;
  grade: number | null;
  kind: LimitKind;
  value: number | string;
  unit: string;
  sort_order: number;
};

type CommodityRow = {
  id: string;
  name_es: string;
  color_bg: string;
  color_ink: string;
  standards: {
    code: string;
    resolution: string | null;
    kind: StandardKind;
    note_es: string;
    standard_limits: LimitRow[];
  }[];
};

function readCache(commodityId: string): StandardData | null {
  try {
    const raw = localStorage.getItem(cacheKey(commodityId));
    return raw ? (JSON.parse(raw) as StandardData) : null;
  } catch {
    return null;
  }
}

function writeCache(value: StandardData) {
  try {
    localStorage.setItem(cacheKey(value.commodityId), JSON.stringify(value));
  } catch {
    // Sin almacenamiento (por ejemplo, en el servidor web): no se guarda.
  }
}

/** Arma el árbol: cada rubro con sus subrubros, en orden */
function buildFactors(rows: FactorRow[]): Factor[] {
  const sorted = [...rows].sort((a, b) => a.sort_order - b.sort_order);
  const toSub = (r: FactorRow): SubFactor => ({
    id: r.id,
    name: r.name_es,
    description: r.description_es,
    photoUrl: photoUrlFor(r.photo_path),
  });
  return sorted
    .filter((r) => r.parent_id === null)
    .map((r) => ({
      ...toSub(r),
      children: sorted.filter((c) => c.parent_id === r.id).map(toSub),
    }));
}

/** Descarga la norma del servidor. Devuelve null si no hay señal o no existe el grano. */
async function fetchStandard(commodityId: string): Promise<StandardData | null> {
  const [commodity, factors] = await Promise.all([
    supabase
      .from("commodities")
      .select(
        "id, name_es, color_bg, color_ink, standards(code, resolution, kind, note_es, standard_limits(factor_id, label_es, grade, kind, value, unit, sort_order))",
      )
      .eq("id", commodityId)
      .maybeSingle(),
    supabase
      .from("factors")
      .select("id, parent_id, name_es, description_es, photo_path, sort_order")
      .eq("commodity_id", commodityId),
  ]);

  if (commodity.error || factors.error || !commodity.data) return null;

  const row = commodity.data as CommodityRow;
  const factorRows = (factors.data ?? []) as FactorRow[];
  const names = new Map(factorRows.map((f) => [f.id, f.name_es]));
  const first = row.standards?.[0];

  return {
    commodityId: row.id,
    commodityName: row.name_es,
    colorBg: row.color_bg,
    colorInk: row.color_ink,
    standard: first
      ? {
          code: first.code,
          resolution: first.resolution,
          kind: first.kind,
          note: first.note_es,
          limits: first.standard_limits
            .map((l) => ({
              factorId: l.factor_id,
              label: (l.factor_id !== null && names.get(l.factor_id)) || l.label_es,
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
  // Primero, lo guardado en el dispositivo (funciona sin señal)
  const [data, setData] = useState<StandardData | null>(() => readCache(commodityId));
  const [status, setStatus] = useState<StandardStatus>(() => (data ? "cached" : "loading"));

  // Después, lo último del servidor
  const apply = useCallback((fresh: StandardData | null) => {
    if (!fresh) {
      setStatus((prev) => (prev === "loading" || prev === "error" ? "error" : "cached"));
      return;
    }
    writeCache(fresh);
    setData(fresh);
    setStatus("fresh");
  }, []);

  useEffect(() => {
    fetchStandard(commodityId).then(apply);
  }, [commodityId, apply]);

  const reload = useCallback(() => {
    fetchStandard(commodityId).then(apply);
  }, [commodityId, apply]);

  return { data, status, reload };
}
