/**
 * Un bloque del Perfil: título chico y una tarjeta con su contenido.
 */
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { fonts, type GrainPalette } from "@/theme";

type Props = { title: string; palette: GrainPalette; children: ReactNode };

export function SettingsSection({ title, palette: p, children }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={[styles.title, { color: p.ink }]}>{title}</Text>
      <View style={[styles.card, { backgroundColor: p.card }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  title: { fontFamily: fonts.bodySemi, fontSize: 13, opacity: 0.7, paddingHorizontal: 4 },
  card: { borderRadius: 24, padding: 6 },
});
