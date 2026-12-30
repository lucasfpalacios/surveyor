/**
 * Las mercaderías (granos) y su norma principal, para el Inicio.
 *
 * Se guarda una copia en el dispositivo: la app abre con lo último descargado
 * aunque no haya señal, y cuando hay conexión se actualiza sola.
 * Los textos vienen en los tres idiomas (_es, _en, _pt); se elige al mostrarlos.
 */
import { useCallback } from "react";

import { useCached } from "@/lib/cached";
import { supabase } from "@/lib/supabase";
import { grains, type GrainId, type GrainPalette } from "@/theme";

/** Carpeta de Supabase Storage donde están las fotos de los granos */
const PHOTOS_BUCKET = "photos";
/** "v2": la copia guardada antes de los tres idiomas se descarta */
const STORAGE_KEY = "surveyor.commodities.v2";

export type StandardKind = "grades" | "base_tolerance";

export type Standard = {
  code: string;
  kind: StandardKind;
  note_es: string;
  note_en: string;
  note_pt: string;
};

export type Commodity = {
  id: string;
  name_es: string;
  name_en: string;
  name_pt: string;
  /** Dirección de la foto, o null si todavía no tiene */
  photoUrl: string | null;
  /** Colores cargados en la base, por si el grano no está en el tema */
  colorBg: string;
  colorInk: string;
  standard: Standard | null;
};

export type { CachedStatus as CommoditiesStatus } from "@/lib/cached";

type Row = Omit<Commodity, "photoUrl" | "colorBg" | "colorInk" | "standard"> & {
  color_bg: string;
  color_ink: string;
  photo_path: string | null;
  standards: Standard[] | null;
};

/** Dirección pública de una foto guardada en Storage */
export function photoUrlFor(path: string | null): string | null {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return supabase.storage.from(PHOTOS_BUCKET).getPublicUrl(path).data.publicUrl;
}

function fromRow(row: Row): Commodity {
  return {
    id: row.id,
    name_es: row.name_es,
    name_en: row.name_en,
    name_pt: row.name_pt,
    photoUrl: photoUrlFor(row.photo_path),
    colorBg: row.color_bg,
    colorInk: row.color_ink,
    standard: row.standards?.[0] ?? null,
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

/** Descarga los granos del servidor. Si no hay señal, lanza un error. */
async function fetchCommodities(): Promise<Commodity[]> {
  const { data, error } = await supabase
    .from("commodities")
    .select(
      "id, name_es, name_en, name_pt, color_bg, color_ink, photo_path, standards(code, kind, note_es, note_en, note_pt)",
    )
    .order("sort_order");
  if (error) throw error;
  return ((data ?? []) as Row[]).map(fromRow);
}

export function useCommodities() {
  const fetcher = useCallback(() => fetchCommodities(), []);
  const { data, status, reload } = useCached<Commodity[]>(STORAGE_KEY, fetcher);
  return { commodities: data ?? [], status, reload };
}
