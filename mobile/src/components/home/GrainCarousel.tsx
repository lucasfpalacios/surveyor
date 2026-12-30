/**
 * Carrusel de granos: una tarjeta por grano, se pasa de a una deslizando.
 * Mientras se desliza, avisa la posición (`progress`) para mezclar los colores.
 */
import { Image } from "expo-image";
import type { Ref } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedScrollHandler, type SharedValue } from "react-native-reanimated";

import { paletteFor, type Commodity, type StandardKind } from "@/lib/commodities";
import { fonts } from "@/theme";

export const kindLabel: Record<StandardKind, string> = {
  grades: "por grados",
  base_tolerance: "base y tolerancias",
};

type Props = {
  commodities: Commodity[];
  width: number;
  photoHeight: number;
  progress: SharedValue<number>;
  ref?: Ref<FlatList<Commodity>>;
};

export function GrainCarousel({ commodities, width, photoHeight, progress, ref }: Props) {
  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      progress.set(event.contentOffset.x / width);
    },
  });

  return (
    <Animated.FlatList
      ref={ref}
      data={commodities}
      keyExtractor={(item) => item.id}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      onScroll={onScroll}
      scrollEventThrottle={16}
      getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
      renderItem={({ item }) => <GrainCard commodity={item} width={width} height={photoHeight} />}
    />
  );
}

type CardProps = { commodity: Commodity; width: number; height: number };

function GrainCard({ commodity, width, height }: CardProps) {
  // La tarjeta viaja con su página, así que usa siempre los colores de su grano
  const p = paletteFor(commodity);
  const { standard } = commodity;

  return (
    <View style={{ width, paddingHorizontal: 20 }}>
      <View style={[styles.photo, { height, backgroundColor: p.card }]}>
        {commodity.photoUrl ? (
          <Image
            source={{ uri: commodity.photoUrl }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={200}
            accessibilityLabel={`Foto de ${commodity.name}`}
          />
        ) : (
          // Sin foto todavía: un grano dibujado en el color de la mercadería
          <View style={styles.placeholder}>
            <View style={[styles.bigGrain, { borderColor: p.bg, backgroundColor: p.soft2 }]}>
              <View style={[styles.bigGrainLine, { backgroundColor: p.bg }]} />
            </View>
          </View>
        )}

        {standard && (
          <View style={[styles.pill, { backgroundColor: p.ink, maxWidth: width - 72 }]}>
            <Text style={[styles.pillText, { color: p.bg }]} numberOfLines={1}>
              {standard.code} · {kindLabel[standard.kind]}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { borderRadius: 32, overflow: "hidden" },
  placeholder: { flex: 1, alignItems: "center", justifyContent: "center" },
  bigGrain: {
    width: 96,
    height: 144,
    borderRadius: 56,
    borderWidth: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  bigGrainLine: { width: 10, height: 76, borderRadius: 5 },
  pill: {
    position: "absolute",
    left: 16,
    bottom: 16,
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 18,
    justifyContent: "center",
  },
  pillText: { fontFamily: fonts.bodySemi, fontSize: 15 },
});
