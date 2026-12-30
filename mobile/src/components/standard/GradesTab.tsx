/**
 * Pestaña "Grados": se elige el grado (1, 2 o 3) y se ven sus valores,
 * ej. "Granos dañados — máx. 5 %".
 */
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { formatValue } from "@/lib/format";
import type { Limit } from "@/lib/standard";
import { fonts, type GrainPalette } from "@/theme";

import { NoteCard } from "./NoteCard";
import { Segmented } from "./Segmented";

const prefix: Record<Limit["kind"], string> = {
  min: "mín.",
  max: "máx.",
  base: "base",
  tolerance: "tol.",
};

type Props = { limits: Limit[]; note: string; palette: GrainPalette };

export function GradesTab({ limits, note, palette: p }: Props) {
  // Grados que tiene la norma, en orden
  const grades = [...new Set(limits.map((l) => l.grade).filter((g) => g !== null))].sort(
    (a, b) => a - b,
  );
  const [grade, setGrade] = useState(grades[0] ?? 1);
  const rows = limits.filter((l) => l.grade === grade);

  return (
    <View style={styles.wrap}>
      {grades.length > 0 && (
        <Segmented
          variant="chips"
          options={grades.map((g) => ({ value: g, label: `Grado ${g}` }))}
          value={grade}
          onChange={setGrade}
          palette={p}
        />
      )}

      <View style={[styles.list, { backgroundColor: p.card }]}>
        {rows.length === 0 ? (
          <Text style={[styles.empty, { color: p.ink }]}>Sin valores cargados para este grado.</Text>
        ) : (
          rows.map((l, i) => (
            <View
              key={`${l.label}-${l.kind}`}
              style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: p.line }]}
            >
              <Text style={[styles.label, { color: p.ink }]}>{l.label}</Text>
              <Text style={[styles.value, { color: p.ink }]}>
                {prefix[l.kind]} {formatValue(l.value, l.unit)}
              </Text>
            </View>
          ))
        )}
      </View>

      <NoteCard title="Fuera de estándar" text={note} palette={p} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 16 },
  list: { borderRadius: 24, paddingHorizontal: 18 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 15,
  },
  label: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 20 },
  value: { fontFamily: fonts.bodyBold, fontSize: 15 },
  empty: { fontFamily: fonts.body, fontSize: 15, paddingVertical: 18, opacity: 0.75 },
});
