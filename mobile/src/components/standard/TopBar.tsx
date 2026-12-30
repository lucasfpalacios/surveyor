/**
 * Barra superior: volver, título chico y guardar (todavía sin función).
 */
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Icon } from "@/components/Icon";
import { fonts, type GrainPalette } from "@/theme";

type Props = { palette: GrainPalette; title?: string };

export function TopBar({ palette: p, title = "Normativa" }: Props) {
  function back() {
    // Si se abrió directo (por ejemplo desde un enlace), vuelve al Inicio
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  return (
    <View style={styles.row}>
      <Pressable
        onPress={back}
        accessibilityRole="button"
        accessibilityLabel="Volver"
        style={({ pressed }) => [styles.round, { backgroundColor: p.soft }, pressed && styles.pressed]}
      >
        <Icon name="back" size={20} color={p.ink} />
      </Pressable>

      <Text style={[styles.title, { color: p.ink }]}>{title}</Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Guardar"
        style={({ pressed }) => [styles.round, { backgroundColor: p.soft }, pressed && styles.pressed]}
      >
        <Icon name="saved" size={20} color={p.ink} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  round: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontFamily: fonts.bodySemi, fontSize: 15 },
  pressed: { opacity: 0.7 },
});
