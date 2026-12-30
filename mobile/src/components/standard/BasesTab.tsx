/**
 * Pestaña "Bases" (soja, girasol): tabla Rubro | Base | Tolerancia.
 * Si un rubro no tiene base o tolerancia, se muestra "—".
 */
import { StyleSheet, Text, View } from "react-native";

import { localized, useLang, type Lang } from "@/i18n";
import { formatValue } from "@/lib/format";
import type { Limit } from "@/lib/standard";
import { fonts, type GrainPalette } from "@/theme";

import { NoteCard } from "./NoteCard";

type Row = { label: string; base: string; tolerance: string };

/** Junta la base y la tolerancia de cada rubro en una sola fila */
function toRows(limits: Limit[], lang: Lang): Row[] {
  const rows = new Map<string, Row>();
  for (const l of limits) {
    const key = l.factorId !== null ? `f${l.factorId}` : `l${l.label_es}`;
    const row = rows.get(key) ?? { label: localized(l, "label", lang), base: "—", tolerance: "—" };
    if (l.kind === "base") row.base = formatValue(l.value, l.unit, lang);
    if (l.kind === "tolerance") row.tolerance = formatValue(l.value, l.unit, lang);
    rows.set(key, row);
  }
  return [...rows.values()];
}

type Props = { limits: Limit[]; note: string; palette: GrainPalette };

export function BasesTab({ limits, note, palette: p }: Props) {
  const { t, lang } = useLang();
  const rows = toRows(limits, lang);

  return (
    <View style={styles.wrap}>
      <View style={[styles.table, { backgroundColor: p.card }]}>
        <View style={styles.row}>
          <Text style={[styles.head, styles.name, { color: p.ink }]}>
            {t("standard.table.factor")}
          </Text>
          <Text style={[styles.head, styles.num, { color: p.ink }]}>{t("standard.table.base")}</Text>
          <Text style={[styles.head, styles.num, { color: p.ink }]}>
            {t("standard.table.tolerance")}
          </Text>
        </View>
        {rows.map((r) => (
          <View
            key={r.label}
            style={[styles.row, { borderTopWidth: 1, borderTopColor: p.line }]}
          >
            <Text style={[styles.cell, styles.name, { color: p.ink }]}>{r.label}</Text>
            <Text style={[styles.value, styles.num, { color: p.ink }]}>{r.base}</Text>
            <Text style={[styles.value, styles.num, { color: p.ink }]}>{r.tolerance}</Text>
          </View>
        ))}
      </View>

      <NoteCard title={t("standard.keepInMind")} text={note} palette={p} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 16 },
  table: { borderRadius: 24, paddingHorizontal: 16 },
  row: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 13 },
  name: { flex: 1 },
  num: { width: 84, textAlign: "right" },
  head: { fontFamily: fonts.bodySemi, fontSize: 13, opacity: 0.7 },
  cell: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 20 },
  value: { fontFamily: fonts.bodyBold, fontSize: 15 },
});
