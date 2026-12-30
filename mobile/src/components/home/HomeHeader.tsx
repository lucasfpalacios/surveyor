/**
 * Encabezado del Inicio: logo, "Surveyor", búsqueda y el chip de idioma.
 * El chip muestra el idioma actual (ES / EN / PT) y abre Ajustes.
 */
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { Icon } from "@/components/Icon";
import { useLang } from "@/i18n";
import { fonts, type GrainPalette } from "@/theme";

import { useGrainColor } from "./GrainColors";

type Props = {
  /** Colores del grano que se está viendo (para los íconos) */
  palette: GrainPalette;
  status: "fresh" | "cached";
};

export function HomeHeader({ palette, status }: Props) {
  const { t, lang } = useLang();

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
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("common.search")}
              style={styles.fill}
            >
              <Icon name="search" size={20} color={palette.ink} />
            </Pressable>
          </Animated.View>

          <Animated.View style={[styles.chip, softBg]}>
            <Pressable
              onPress={() => router.push("/ajustes")}
              accessibilityRole="button"
              accessibilityLabel={t("home.languageChip")}
              style={styles.fill}
            >
              <Animated.Text style={[styles.chipText, ink]}>{lang.toUpperCase()}</Animated.Text>
            </Pressable>
          </Animated.View>
        </View>
      </View>

      <Animated.Text style={[styles.status, ink]}>
        {status === "fresh" ? t("common.upToDateLine") : t("common.cachedLine")}
      </Animated.Text>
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
});
