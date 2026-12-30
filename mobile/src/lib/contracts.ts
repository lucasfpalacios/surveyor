/**
 * Contratos comerciales (ANEC 41, GAFTA, FOSFA, OAIC): la lista y el detalle.
 * Se guarda una copia en el dispositivo (una para la lista y una por contrato),
 * así se pueden consultar sin señal.
 *
 * Los contratos en borrador solo los reciben los administradores: el servidor
 * se los oculta a los peritos.
 */
import { useCallback } from "react";

import { useCached } from "@/lib/cached";
import { paletteFor } from "@/lib/commodities";
import { supabase } from "@/lib/supabase";
import { grains, type GrainPalette } from "@/theme";

export type ContractSummary = {
  id: number;
  code: string;
  section: string;
  published: boolean;
  /** Grano del contrato, o null si sirve para todos (ej. GAFTA) */
  commodity: { id: string; name: string; colorBg: string; colorInk: string } | null;
};

export type ContractTerm = { label: string; value: string };

export type ContractDetail = ContractSummary & {
  summary: string;
  officialUrl: string | null;
  hasSamplingCalculator: boolean;
  terms: ContractTerm[];
};

type CommodityRef = { id: string; name_es: string; color_bg: string; color_ink: string };

type SummaryRow = {
  id: number;
  code: string;
  section_es: string;
  published: boolean;
  // Supabase puede devolver el grano como objeto o como lista de uno
  commodities: CommodityRef | CommodityRef[] | null;
};

type DetailRow = SummaryRow & {
  summary_es: string;
  official_url: string | null;
  has_sampling_calculator: boolean;
  contract_terms: { label_es: string; value: string; sort_order: number }[] | null;
};

const SUMMARY_COLUMNS =
  "id, code, section_es, published, commodities(id, name_es, color_bg, color_ink)";

function toSummary(row: SummaryRow): ContractSummary {
  const c = Array.isArray(row.commodities) ? row.commodities[0] : row.commodities;
  return {
    id: row.id,
    code: row.code,
    section: row.section_es,
    published: row.published,
    commodity: c ? { id: c.id, name: c.name_es, colorBg: c.color_bg, colorInk: c.color_ink } : null,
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

  return useCached<ContractSummary[]>("surveyor.contracts", fetcher);
}

/** Un contrato con sus valores. `data` es null si no existe o no está disponible. */
export function useContract(id: number) {
  const fetcher = useCallback(async () => {
    if (!Number.isFinite(id)) return null;
    const { data, error } = await supabase
      .from("contracts")
      .select(
        `${SUMMARY_COLUMNS}, summary_es, official_url, has_sampling_calculator, contract_terms(label_es, value, sort_order)`,
      )
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;

    const row = data as DetailRow;
    return {
      ...toSummary(row),
      summary: row.summary_es,
      officialUrl: row.official_url,
      hasSamplingCalculator: row.has_sampling_calculator,
      terms: [...(row.contract_terms ?? [])]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((t) => ({ label: t.label_es, value: t.value })),
    } satisfies ContractDetail;
  }, [id]);

  return useCached<ContractDetail>(`surveyor.contract.${id}`, fetcher);
}
