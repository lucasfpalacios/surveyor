/**
 * Debajo del carrusel: el nombre del grano en grande, qué tiene su norma
 * y tres accesos: la norma, los rubros y la calculadora que usa ese grano.
 */
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { Icon, type IconName } from "@/components/Icon";
import { localized, useLang } from "@/i18n";
import { toolForGrain } from "@/lib/calc/tools";
import type { Commodity } from "@/lib/commodities";
import { fonts, type GrainPalette } from "@/theme";

import { useGrainColor, useSettleFade } from "./GrainColors";

type Props = {
  commodity: Commodity;
  /** Colores del grano que se está viendo (para los íconos) */
  palette: GrainPalette;
};

export function GrainDetail({ commodity, palette }: Props) {
  const { t, lang } = useLang();
  const ink = useGrainColor("ink");
  const fade = useSettleFade();

  const subtitle = t(`home.subtitle.${commodity.standard?.kind ?? "grades"}`);

  // Soja y girasol → TC / SSS; el resto → peso hectolítrico
  const tool = toolForGrain(commodity.id);

  // Norma y rubros se abren encima; Calcular es una sección (pestaña) y se cambia a ella
  const tiles: { icon: IconName; label: string; open?: () => void }[] = [
    {
      icon: "grades",
      label: t("home.tiles.grades"),
      open: () =>
        router.push({ pathname: "/grano/[id]", params: { id: commodity.id, tab: "norma" } }),
    },
    {
      icon: "photos",
      label: t("home.tiles.factors"),
      open: () =>
        router.push({ pathname: "/grano/[id]", params: { id: commodity.id, tab: "rubros" } }),
    },
    {
      ...(tool === "sss"
        ? { icon: "convert" as const, label: t("home.tiles.converter") }
        : { icon: "scale" as const, label: t("home.tiles.testWeight") }),
      open: () => router.navigate({ pathname: "/calcular", params: { tool, grain: commodity.id } }),
    },
  ];

  return (
    <View>
      <Animated.View style={fade}>
        <Animated.Text
          style={[styles.name, ink]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.6}
        >
          {localized(commodity, "name", lang)}
        </Animated.Text>
        <Animated.Text style={[styles.subtitle, ink]}>{subtitle}</Animated.Text>
      </Animated.View>

      <View style={styles.tiles}>
        {tiles.map((t) => (
          <Tile key={t.label} icon={t.icon} label={t.label} open={t.open} palette={palette} />
        ))}
      </View>
    </View>
  );
}

type TileProps = { icon: IconName; label: string; open?: () => void; palette: GrainPalette };

function Tile({ icon, label, open, palette }: TileProps) {
  const cardBg = useGrainColor("card", "backgroundColor");
  const iconBg = useGrainColor("ink", "backgroundColor");
  const ink = useGrainColor("ink");

  return (
    <Animated.View style={[styles.tile, cardBg]}>
      <Pressable
        onPress={open}
        accessibilityRole="button"
        style={({ pressed }) => [styles.tileInner, pressed && styles.pressed]}
      >
        <Animated.View style={[styles.tileIcon, iconBg]}>
          <Icon name={icon} size={18} color={palette.bg} />
        </Animated.View>
        <Animated.Text style={[styles.tileLabel, ink]} numberOfLines={2}>
          {label}
        </Animated.Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  name: { fontFamily: fonts.title, fontSize: 44, letterSpacing: -1.5 },
  subtitle: { fontFamily: fonts.bodyMedium, fontSize: 15, marginTop: 2, opacity: 0.8 },
  tiles: { flexDirection: "row", gap: 10, marginTop: 18 },
  tile: { flex: 1, borderRadius: 24, overflow: "hidden" },
  tileInner: { padding: 14, minHeight: 116, justifyContent: "space-between" },
  tileIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.7 },
  tileLabel: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 18, marginTop: 12 },
});
