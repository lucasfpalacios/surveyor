/**
 * Botón para abrir el contrato oficial en el navegador del teléfono.
 */
import * as WebBrowser from "expo-web-browser";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Icon } from "@/components/Icon";
import { fonts, type GrainPalette } from "@/theme";

export function OfficialLink({ url, palette: p }: { url: string; palette: GrainPalette }) {
  async function open() {
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch {
      // Si no se pudo abrir (ej. dirección mal cargada), no hace nada
    }
  }

  return (
    <View>
      <Pressable
        onPress={open}
        accessibilityRole="link"
        accessibilityHint="Se abre fuera de la app"
        style={({ pressed }) => [styles.row, { backgroundColor: p.ink }, pressed && styles.pressed]}
      >
        <Text style={[styles.text, { color: p.bg }]}>Abrir el contrato oficial</Text>
        <Icon name="external" size={18} color={p.bg} />
      </Pressable>
      <Text style={[styles.note, { color: p.ink }]}>Se abre fuera de la app. Requiere conexión.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 56,
    borderRadius: 28,
    paddingHorizontal: 22,
  },
  pressed: { opacity: 0.8 },
  text: { fontFamily: fonts.bodyBold, fontSize: 16 },
  note: { fontFamily: fonts.body, fontSize: 13, textAlign: "center", marginTop: 8, opacity: 0.7 },
});
