/**
 * Contratos comerciales (ANEC 41, GAFTA, FOSFA, OAIC): la lista y el detalle.
 * Se guarda una copia en el dispositivo (una para la lista y una por contrato),
 * así se pueden consultar sin señal.
 *
 * Los contratos en borrador solo los reciben los administradores: el servidor
 * se los oculta a los peritos.
 * Los textos vienen en los tres idiomas (_es, _en, _pt); se elige al mostrarlos.
 */
import { useCallback } from "react";

import type { Texts } from "@/i18n/localized";
import { useCached } from "@/lib/cached";
import { paletteFor } from "@/lib/commodities";
import { supabase } from "@/lib/supabase";
import { grains, type GrainPalette } from "@/theme";

export type ContractSummary = Texts<"section"> & {
  id: number;
  code: string;
  published: boolean;
  /** Grano del contrato, o null si sirve para todos (ej. GAFTA) */
  commodity: (Texts<"name"> & { id: string; colorBg: string; colorInk: string }) | null;
};

/** Un valor del contrato; `value` ya viene escrito (ej. "18,5 %") */
export type ContractTerm = Texts<"label"> & { value: string };

export type ContractDetail = ContractSummary &
  Texts<"summary"> & {
    officialUrl: string | null;
    hasSamplingCalculator: boolean;
    terms: ContractTerm[];
  };

type CommodityRef = Texts<"name"> & { id: string; color_bg: string; color_ink: string };

type SummaryRow = Texts<"section"> & {
  id: number;
  code: string;
  published: boolean;
  // Supabase puede devolver el grano como objeto o como lista de uno
  commodities: CommodityRef | CommodityRef[] | null;
};

type DetailRow = SummaryRow &
  Texts<"summary"> & {
    official_url: string | null;
    has_sampling_calculator: boolean;
    contract_terms: (Texts<"label"> & { value: string; sort_order: number })[] | null;
  };

const SUMMARY_COLUMNS =
  "id, code, section_es, section_en, section_pt, published, commodities(id, name_es, name_en, name_pt, color_bg, color_ink)";

function toSummary(row: SummaryRow): ContractSummary {
  const c = Array.isArray(row.commodities) ? row.commodities[0] : row.commodities;
  return {
    id: row.id,
    code: row.code,
    section_es: row.section_es,
    section_en: row.section_en,
    section_pt: row.section_pt,
    published: row.published,
    commodity: c
      ? {
          id: c.id,
          name_es: c.name_es,
          name_en: c.name_en,
          name_pt: c.name_pt,
          colorBg: c.color_bg,
          colorInk: c.color_ink,
        }
      : null,
  };
}

/** Colores del contrato: los de su grano, o los del trigo si no tiene grano */
export function contractPalette(contract: ContractSummary): GrainPalette {
  return contract.commodity ? paletteFor(contract.commodity) : grains.trigo;
}

/** Lista de contratos */
export function useContracts() {
  const fetcher = useCallback(async () => {
    const { data, error } = await supabase
      .from("contracts")
      .select(SUMMARY_COLUMNS)
      .order("sort_order");
    if (error) throw error;
    return ((data ?? []) as SummaryRow[]).map(toSummary);
  }, []);

  // "v2": la copia guardada antes de los tres idiomas se descarta
  return useCached<ContractSummary[]>("surveyor.contracts.v2", fetcher);
}

/** Un contrato con sus valores. `data` es null si no existe o no está disponible. */
export function useContract(id: number) {
  const fetcher = useCallback(async () => {
    if (!Number.isFinite(id)) return null;
    const { data, error } = await supabase
      .from("contracts")
      .select(
        `${SUMMARY_COLUMNS}, summary_es, summary_en, summary_pt, official_url, has_sampling_calculator, contract_terms(label_es, label_en, label_pt, value, sort_order)`,
      )
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;

    const row = data as DetailRow;
    return {
      ...toSummary(row),
      summary_es: row.summary_es,
      summary_en: row.summary_en,
      summary_pt: row.summary_pt,
      officialUrl: row.official_url,
      hasSamplingCalculator: row.has_sampling_calculator,
      terms: [...(row.contract_terms ?? [])]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((t) => ({
          label_es: t.label_es,
          label_en: t.label_en,
          label_pt: t.label_pt,
          value: t.value,
        })),
    } satisfies ContractDetail;
  }, [id]);

  // "v2": la copia guardada antes de los tres idiomas se descarta
  return useCached<ContractDetail>(`surveyor.contract.v2.${id}`, fetcher);
}
