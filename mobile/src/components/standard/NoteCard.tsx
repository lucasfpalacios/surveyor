/**
 * Tarjeta con la aclaración de la norma (ej. cuándo queda "fuera de estándar").
 */
import { StyleSheet, Text, View } from "react-native";

import { fonts, type GrainPalette } from "@/theme";

type Props = { title: string; text: string; palette: GrainPalette };

export function NoteCard({ title, text, palette: p }: Props) {
  if (!text) return null;
  return (
    <View style={[styles.card, { backgroundColor: p.ink }]}>
      <Text style={[styles.title, { color: p.bg }]}>{title}</Text>
      <Text style={[styles.text, { color: p.bg }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, padding: 18, gap: 6 },
  title: { fontFamily: fonts.titleSemi, fontSize: 15 },
  text: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, opacity: 0.9 },
});
