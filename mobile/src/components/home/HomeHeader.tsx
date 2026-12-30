/**
 * Encabezado del Inicio: logo, "Surveyor", búsqueda y el chip de idioma.
 * El chip abre un menú chico con la persona que ingresó y "Cerrar sesión".
 */
import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import Animated from "react-native-reanimated";

import { Icon } from "@/components/Icon";
import { useAccess } from "@/lib/access";
import { fonts, type GrainPalette } from "@/theme";

import { useGrainColor } from "./GrainColors";

type Props = {
  /** Colores del grano que se está viendo (para íconos y el menú) */
  palette: GrainPalette;
  status: "fresh" | "cached";
};

export function HomeHeader({ palette, status }: Props) {
  const { person, signOut } = useAccess();
  const [menuOpen, setMenuOpen] = useState(false);

  const ink = useGrainColor("ink");
  const inkBg = useGrainColor("ink", "backgroundColor");
  const bgBorder = useGrainColor("bg", "borderColor");
  const bgFill = useGrainColor("bg", "backgroundColor");
  const softBg = useGrainColor("soft", "backgroundColor");

  return (
    <View>
      <View style={styles.row}>
        {/* Logo: un grano dibujado dentro de un círculo */}
        <Animated.View style={[styles.logo, inkBg]}>
          <Animated.View style={[styles.grain, bgBorder]}>
            <Animated.View style={[styles.grainLine, bgFill]} />
          </Animated.View>
        </Animated.View>
        <Animated.Text style={[styles.title, ink]}>Surveyor</Animated.Text>

        <View style={styles.actions}>
          {/* Búsqueda: todavía sin función */}
          <Animated.View style={[styles.round, softBg]}>
            <Pressable accessibilityRole="button" accessibilityLabel="Buscar" style={styles.fill}>
              <Icon name="search" size={20} color={palette.ink} />
            </Pressable>
          </Animated.View>

          <Animated.View style={[styles.chip, softBg]}>
            <Pressable
              onPress={() => setMenuOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Idioma y cuenta"
              style={styles.fill}
            >
              <Animated.Text style={[styles.chipText, ink]}>ES</Animated.Text>
            </Pressable>
          </Animated.View>
        </View>
      </View>

      <Animated.Text style={[styles.status, ink]}>
        {status === "fresh"
          ? "● Al día y disponible sin conexión"
          : "● Sin conexión: mostrando lo guardado"}
      </Animated.Text>

      {/* Menú del chip */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setMenuOpen(false)}>
          <View style={[styles.menu, { backgroundColor: palette.navBg }]}>
            <Text style={[styles.menuName, { color: palette.bg }]}>{person?.fullName}</Text>
            <Text style={[styles.menuRole, { color: palette.navOff }]}>
              {person?.role === "admin" ? "Administrador" : "Perito"}
            </Text>
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                signOut();
              }}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.menuItem,
                { backgroundColor: palette.bg },
                pressed && styles.pressed,
              ]}
            >
              <Icon name="logout" size={18} color={palette.ink} />
              <Text style={[styles.menuItemText, { color: palette.ink }]}>Cerrar sesión</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  grain: {
    width: 12,
    height: 18,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  grainLine: { width: 2, height: 10, borderRadius: 1 },
  title: { fontFamily: fonts.title, fontSize: 22, letterSpacing: -0.6, flex: 1 },
  actions: { flexDirection: "row", alignItems: "center", gap: 8 },
  round: { width: 42, height: 42, borderRadius: 21, overflow: "hidden" },
  chip: { height: 42, minWidth: 52, borderRadius: 21, overflow: "hidden" },
  fill: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 12 },
  chipText: { fontFamily: fonts.bodyBold, fontSize: 14, letterSpacing: 0.5 },
  status: { fontFamily: fonts.bodyMedium, fontSize: 13, marginTop: 12, opacity: 0.75 },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
    alignItems: "flex-end",
    paddingTop: 110,
    paddingHorizontal: 20,
  },
  menu: { width: 240, borderRadius: 24, padding: 16, gap: 2 },
  menuName: { fontFamily: fonts.bodyBold, fontSize: 16 },
  menuRole: { fontFamily: fonts.body, fontSize: 13, marginBottom: 12 },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 46,
    borderRadius: 23,
    paddingHorizontal: 16,
  },
  menuItemText: { fontFamily: fonts.bodySemi, fontSize: 15 },
  pressed: { opacity: 0.8 },
});
