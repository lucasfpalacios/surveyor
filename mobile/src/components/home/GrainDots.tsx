/**
 * Fila de puntos redondos con borde blanco, uno por grano. El del grano activo lleva un anillo.
 * Tocar un punto lleva el carrusel a ese grano.
 */
import { Image } from "expo-image";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { interpolate, useAnimatedStyle } from "react-native-reanimated";

import { localized, useLang } from "@/i18n";
import { paletteFor, type Commodity } from "@/lib/commodities";

import { useGrainColor, useGrainColors } from "./GrainColors";

type Props = { commodities: Commodity[]; onSelect: (index: number) => void };

export function GrainDots({ commodities, onSelect }: Props) {
  return (
    <View style={styles.row}>
      {commodities.map((c, i) => (
        <Dot key={c.id} commodity={c} index={i} onPress={() => onSelect(i)} />
      ))}
    </View>
  );
}

type DotProps = { commodity: Commodity; index: number; onPress: () => void };

function Dot({ commodity, index, onPress }: DotProps) {
  const { lang } = useLang();
  const { progress } = useGrainColors();
  const p = paletteFor(commodity);
  const ring = useGrainColor("ink", "borderColor");

  // El anillo aparece a medida que el grano se acerca al centro
  const ringOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [index - 1, index, index + 1], [0, 1, 0], "clamp"),
  }));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={localized(commodity, "name", lang)}
      hitSlop={6}
      style={styles.slot}
    >
      <Animated.View style={[styles.ring, ring, ringOpacity]} />
      <View style={[styles.dot, { backgroundColor: p.bg }]}>
        {commodity.photoUrl && (
          <Image source={{ uri: commodity.photoUrl }} style={StyleSheet.absoluteFill} />
        )}
      </View>
    </Pressable>
  );
}

const SIZE = 34;
// Anillo del grano activo, pegado al punto
const RING = SIZE + 6;

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "center", gap: 6 },
  slot: { width: RING, height: RING, alignItems: "center", justifyContent: "center" },
  ring: {
    position: "absolute",
    width: RING,
    height: RING,
    borderRadius: RING / 2,
    borderWidth: 2,
  },
  dot: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    // Borde blanco: así el punto del grano activo se distingue del fondo, que es del mismo color
    borderWidth: 2,
    borderColor: "#FFFFFF",
    overflow: "hidden",
  },
});
