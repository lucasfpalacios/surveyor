/**
 * Las mercaderías (granos) y su norma principal, para el Inicio.
 *
 * Se guarda una copia en el dispositivo: la app abre con lo último descargado
 * aunque no haya señal, y cuando hay conexión se actualiza sola.
 */
import { useCallback, useEffect, useState } from "react";

import { supabase } from "@/lib/supabase";
import { grains, type GrainId, type GrainPalette } from "@/theme";

/** Carpeta de Supabase Storage donde están las fotos de los granos */
const PHOTOS_BUCKET = "photos";
const STORAGE_KEY = "surveyor.commodities";

export type StandardKind = "grades" | "base_tolerance";

export type Standard = { code: string; kind: StandardKind; note: string };

export type Commodity = {
  id: string;
  name: string;
  /** Dirección de la foto, o null si todavía no tiene */
  photoUrl: string | null;
  /** Colores cargados en la base, por si el grano no está en el tema */
  colorBg: string;
  colorInk: string;
  standard: Standard | null;
};

/**
 * - loading: todavía no hay nada para mostrar
 * - fresh: datos recién descargados
 * - cached: sin señal, se muestra lo guardado
 * - error: sin señal y sin nada guardado
 */
export type CommoditiesStatus = "loading" | "fresh" | "cached" | "error";

type Row = {
  id: string;
  name_es: string;
  color_bg: string;
  color_ink: string;
  photo_path: string | null;
  standards: { code: string; kind: StandardKind; note_es: string }[] | null;
};

function readCache(): Commodity[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Commodity[]) : null;
  } catch {
    return null;
  }
}

function writeCache(value: Commodity[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Sin almacenamiento (por ejemplo, en el servidor web): no se guarda.
  }
}

/** Dirección pública de una foto guardada en Storage */
export function photoUrlFor(path: string | null): string | null {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return supabase.storage.from(PHOTOS_BUCKET).getPublicUrl(path).data.publicUrl;
}

function fromRow(row: Row): Commodity {
  const first = row.standards?.[0];
  return {
    id: row.id,
    name: row.name_es,
    photoUrl: photoUrlFor(row.photo_path),
    colorBg: row.color_bg,
    colorInk: row.color_ink,
    standard: first ? { code: first.code, kind: first.kind, note: first.note_es } : null,
  };
}

/** Los colores de un grano: los del tema y, si no está, los de la base */
export function paletteFor(
  commodity: Pick<Commodity, "id" | "colorBg" | "colorInk">,
): GrainPalette {
  const themed = grains[commodity.id as GrainId];
  if (themed) return themed;
  return {
    ...grains.maiz,
    bg: commodity.colorBg,
    ink: commodity.colorInk,
    navBg: commodity.colorInk,
  };
}

/** Descarga los granos del servidor. Devuelve null si no hay señal. */
async function fetchCommodities(): Promise<Commodity[] | null> {
  const { data, error } = await supabase
    .from("commodities")
    .select("id, name_es, color_bg, color_ink, photo_path, standards(code, kind, note_es)")
    .order("sort_order");
  if (error || !data) return null;
  return (data as Row[]).map(fromRow);
}

export function useCommodities() {
  // Primero, lo guardado en el dispositivo (funciona sin señal)
  const [commodities, setCommodities] = useState<Commodity[]>(() => readCache() ?? []);
  const [status, setStatus] = useState<CommoditiesStatus>(() =>
    commodities.length ? "cached" : "loading",
  );

  // Después, lo último del servidor
  const apply = useCallback((fresh: Commodity[] | null) => {
    if (!fresh) {
      setStatus((prev) => (prev === "loading" || prev === "error" ? "error" : "cached"));
      return;
    }
    writeCache(fresh);
    setCommodities(fresh);
    setStatus("fresh");
  }, []);

  useEffect(() => {
    fetchCommodities().then(apply);
  }, [apply]);

  const reload = useCallback(() => {
    fetchCommodities().then(apply);
  }, [apply]);

  return { commodities, status, reload };
}
