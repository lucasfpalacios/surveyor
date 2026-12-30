/**
 * Pestaña "Bases" (soja, girasol): tabla Rubro | Base | Tolerancia.
 * Si un rubro no tiene base o tolerancia, se muestra "—".
 */
import { StyleSheet, Text, View } from "react-native";

import { formatValue } from "@/lib/format";
import type { Limit } from "@/lib/standard";
import { fonts, type GrainPalette } from "@/theme";

import { NoteCard } from "./NoteCard";

type Row = { label: string; base: string; tolerance: string };

/** Junta la base y la tolerancia de cada rubro en una sola fila */
function toRows(limits: Limit[]): Row[] {
  const rows = new Map<string, Row>();
  for (const l of limits) {
    const key = l.factorId !== null ? `f${l.factorId}` : `l${l.label}`;
    const row = rows.get(key) ?? { label: l.label, base: "—", tolerance: "—" };
    if (l.kind === "base") row.base = formatValue(l.value, l.unit);
    if (l.kind === "tolerance") row.tolerance = formatValue(l.value, l.unit);
    rows.set(key, row);
  }
  return [...rows.values()];
}

type Props = { limits: Limit[]; note: string; palette: GrainPalette };

export function BasesTab({ limits, note, palette: p }: Props) {
  const rows = toRows(limits);

  return (
    <View style={styles.wrap}>
      <View style={[styles.table, { backgroundColor: p.card }]}>
        <View style={styles.row}>
          <Text style={[styles.head, styles.name, { color: p.ink }]}>Rubro</Text>
          <Text style={[styles.head, styles.num, { color: p.ink }]}>Base</Text>
          <Text style={[styles.head, styles.num, { color: p.ink }]}>Tolerancia</Text>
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

      <NoteCard title="A tener en cuenta" text={note} palette={p} />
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
