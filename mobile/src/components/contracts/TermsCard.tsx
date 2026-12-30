/**
 * Tarjeta con los valores del contrato (ej. "Humedad, máximo — 14 %").
 * Los valores vienen ya escritos desde la base de datos.
 */
import { StyleSheet, Text, View } from "react-native";

import { localized, useLang } from "@/i18n";
import type { ContractTerm } from "@/lib/contracts";
import { fonts, type GrainPalette } from "@/theme";

type Props = { title: string; terms: ContractTerm[]; palette: GrainPalette };

export function TermsCard({ title, terms, palette: p }: Props) {
  const { lang } = useLang();
  if (terms.length === 0) return null;
  return (
    <View style={[styles.card, { backgroundColor: p.card }]}>
      {title ? <Text style={[styles.title, { color: p.ink }]}>{title}</Text> : null}
      {terms.map((term, i) => (
        <View
          key={`${term.label_es}-${i}`}
          style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: p.line }]}
        >
          <Text style={[styles.label, { color: p.ink }]}>{localized(term, "label", lang)}</Text>
          <Text style={[styles.value, { color: p.ink }]}>{term.value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 4 },
  title: { fontFamily: fonts.titleSemi, fontSize: 16, marginBottom: 4 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 14,
  },
  label: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 20 },
  value: { fontFamily: fonts.bodyBold, fontSize: 15, textAlign: "right" },
});
