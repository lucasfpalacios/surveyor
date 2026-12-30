/**
 * Inicio: el carrusel de granos.
 * Al deslizar, toda la pantalla toma el color del grano que se está viendo.
 */
import { useScrollToTop } from "expo-router";
import { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type ScrollViewInstance,
} from "react-native";
import Animated, { useAnimatedReaction, useSharedValue } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { ScreenStatusBar } from "@/components/ScreenStatusBar";
import { useBarCarousel, useBarPalette } from "@/components/home/BarColors";
import { navSpace } from "@/components/home/BottomNav";
import { GrainCarousel } from "@/components/home/GrainCarousel";
import { GrainColorsProvider, useGrainColor } from "@/components/home/GrainColors";
import { GrainDetail } from "@/components/home/GrainDetail";
import { GrainDots } from "@/components/home/GrainDots";
import { HomeHeader } from "@/components/home/HomeHeader";
import { useLang } from "@/i18n";
import { paletteFor, useCommodities, type Commodity } from "@/lib/commodities";
import { fonts, grains } from "@/theme";

export default function Index() {
  const { commodities, status, reload } = useCommodities();
  const { t } = useLang();

  if (status === "loading") return <Waiting onRetry={reload} />;
  if (status === "error") {
    return <Waiting message={t("home.offlineFirst")} onRetry={reload} />;
  }
  if (commodities.length === 0) {
    return <Waiting message={t("home.empty")} onRetry={reload} />;
  }
  return <Home commodities={commodities} status={status} />;
}

function Home({
  commodities,
  status,
}: {
  commodities: Commodity[];
  status: "fresh" | "cached";
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<Commodity>>(null);
  // Tocar "Inicio" en la barra estando acá sube al principio
  const scrollRef = useRef<ScrollViewInstance>(null);
  useScrollToTop(scrollRef);

  // Posición del carrusel, con decimales (0 = primer grano)
  const progress = useSharedValue(0);
  // El grano más cercano al centro, para los textos e íconos
  const [index, setIndex] = useState(0);

  useAnimatedReaction(
    () => Math.round(progress.value),
    (current, previous) => {
      if (current !== previous) scheduleOnRN(setIndex, current);
    },
  );

  const palettes = useMemo(() => commodities.map(paletteFor), [commodities]);
  const safeIndex = Math.min(Math.max(index, 0), commodities.length - 1);
  const commodity = commodities[safeIndex];
  const palette = palettes[safeIndex];

  // La barra de abajo sigue al carrusel
  useBarCarousel(palettes, progress, palette, commodity.id);

  const photoHeight = Math.round(Math.min(width - 40, height * 0.36));

  return (
    <GrainColorsProvider progress={progress} palettes={palettes}>
      <Background>
        <ScreenStatusBar palette={palette} />
        <SafeAreaView edges={["top"]} style={styles.flex}>
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={{ paddingBottom: navSpace(insets.bottom) }}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.padded}>
              <HomeHeader palette={palette} status={status} />
            </View>

            <View style={styles.carousel}>
              <GrainCarousel
                ref={listRef}
                commodities={commodities}
                width={width}
                photoHeight={photoHeight}
                progress={progress}
              />
            </View>

            <View style={styles.padded}>
              <GrainDots
                commodities={commodities}
                onSelect={(i) => listRef.current?.scrollToIndex({ index: i, animated: true })}
              />
              <View style={styles.detail}>
                <GrainDetail commodity={commodity} palette={palette} />
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Background>
    </GrainColorsProvider>
  );
}

/** Fondo de toda la pantalla, que cambia de color al deslizar */
function Background({ children }: { children: React.ReactNode }) {
  const bg = useGrainColor("bg", "backgroundColor");
  return <Animated.View style={[styles.flex, bg]}>{children}</Animated.View>;
}

/** Mientras se descarga por primera vez, o si no hay nada para mostrar */
function Waiting({ message, onRetry }: { message?: string; onRetry: () => void }) {
  const { t } = useLang();
  const g = grains.maiz;
  useBarPalette(g);
  return (
    <View style={[styles.flex, styles.center, { backgroundColor: g.bg }]}>
      <ScreenStatusBar palette={g} />
      {message ? (
        <>
          <Text style={[styles.waitText, { color: g.ink }]}>{message}</Text>
          <Pressable
            onPress={onRetry}
            accessibilityRole="button"
            style={[styles.retry, { backgroundColor: g.ink }]}
          >
            <Text style={[styles.retryText, { color: g.bg }]}>{t("common.retry")}</Text>
          </Pressable>
        </>
      ) : (
        <ActivityIndicator color={g.ink} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: "center", justifyContent: "center", paddingHorizontal: 32 },
  padded: { paddingHorizontal: 20, paddingTop: 8 },
  carousel: { marginTop: 16, marginBottom: 14 },
  detail: { marginTop: 14 },
  waitText: { fontFamily: fonts.bodyMedium, fontSize: 16, lineHeight: 23, textAlign: "center" },
  retry: {
    marginTop: 20,
    height: 50,
    borderRadius: 25,
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  retryText: { fontFamily: fonts.bodyBold, fontSize: 16 },
});
