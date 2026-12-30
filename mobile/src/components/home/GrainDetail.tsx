/**
 * Debajo del carrusel: el nombre del grano en grande, qué tiene su norma
 * y tres accesos: la norma, los rubros y la calculadora (esta todavía no abre nada).
 */
import { router, type Href } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { Icon, type IconName } from "@/components/Icon";
import type { Commodity } from "@/lib/commodities";
import { fonts, type GrainPalette } from "@/theme";

import { useGrainColor, useSettleFade } from "./GrainColors";

/** Granos que usan el conversor TC / SSS en lugar del peso hectolítrico */
const USES_CONVERTER = new Set(["soja", "girasol"]);

type Props = {
  commodity: Commodity;
  /** Colores del grano que se está viendo (para los íconos) */
  palette: GrainPalette;
};

export function GrainDetail({ commodity, palette }: Props) {
  const ink = useGrainColor("ink");
  const fade = useSettleFade();

  const subtitle =
    commodity.standard?.kind === "base_tolerance"
      ? "Base de comercialización y tolerancias de recibo"
      : "Grados, tolerancias y rubros";

  const tiles: { icon: IconName; label: string; href?: Href }[] = [
    {
      icon: "grades",
      label: "Grados y tolerancias",
      href: { pathname: "/grano/[id]", params: { id: commodity.id, tab: "norma" } },
    },
    {
      icon: "photos",
      label: "Rubros con fotos",
      href: { pathname: "/grano/[id]", params: { id: commodity.id, tab: "rubros" } },
    },
    USES_CONVERTER.has(commodity.id)
      ? { icon: "convert", label: "Conversor TC / SSS" }
      : { icon: "scale", label: "Peso hectolítrico" },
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
          {commodity.name}
        </Animated.Text>
        <Animated.Text style={[styles.subtitle, ink]}>{subtitle}</Animated.Text>
      </Animated.View>

      <View style={styles.tiles}>
        {tiles.map((t) => (
          <Tile key={t.label} icon={t.icon} label={t.label} href={t.href} palette={palette} />
        ))}
      </View>
    </View>
  );
}

type TileProps = { icon: IconName; label: string; href?: Href; palette: GrainPalette };

function Tile({ icon, label, href, palette }: TileProps) {
  const cardBg = useGrainColor("card", "backgroundColor");
  const iconBg = useGrainColor("ink", "backgroundColor");
  const ink = useGrainColor("ink");

  return (
    <Animated.View style={[styles.tile, cardBg]}>
      <Pressable
        onPress={href ? () => router.push(href) : undefined}
        accessibilityRole="button"
        style={({ pressed }) => [styles.tileInner, pressed && href && styles.pressed]}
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
