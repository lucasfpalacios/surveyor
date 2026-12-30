/**
 * Barra de navegación flotante con forma de píldora.
 * Está una sola vez, debajo de las secciones (es la barra de las pestañas):
 * no se mueve al cambiar de sección. Guardados todavía no abre nada.
 *
 * - El fondo del ítem marcado es uno solo y se desliza hasta el ítem tocado.
 * - Íconos y textos pasan suave entre marcado y apagado.
 * - Los colores siguen a la sección que se ve (ver BarColors).
 * - Tocar la sección en la que ya se está vuelve al principio de esa sección.
 */
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { Icon, type IconName } from "@/components/Icon";
import { useLang } from "@/i18n";
import { toolForGrain } from "@/lib/calc/tools";
import { fonts, type GrainPalette } from "@/theme";

import { useBarColor, useBarColors, useBarItemColor } from "./BarColors";

/** Nombre de cada sección dentro de las pestañas */
type Section = "index" | "contratos" | "calcular";

type Item = {
  icon: IconName;
  label: "home" | "contracts" | "calculate" | "saved";
  section?: Section;
};

const items: Item[] = [
  { icon: "home", label: "home", section: "index" },
  { icon: "contracts", label: "contracts", section: "contratos" },
  { icon: "calculate", label: "calculate", section: "calcular" },
  { icon: "saved", label: "saved" },
];

/** Alto de la barra, para dejar lugar abajo del contenido */
export const NAV_HEIGHT = 68;
const PAD = 6;
const ITEM_HEIGHT = NAV_HEIGHT - PAD * 2;

/** Tiempo del cambio entre marcado y apagado */
const FADE_MS = 200;

export function BottomNav({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { t } = useLang();
  const { palette, homeGrain, reduceMotion } = useBarColors();

  const current = state.routes[state.index]?.name;
  const activeIndex = items.findIndex((item) => item.section === current);

  function open(item: Item) {
    const route = state.routes.find((r) => r.name === item.section);
    if (!route) return;

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }

    // Avisar a la sección: si ya estaba abierta, sube al principio
    // (o, en Contratos, vuelve a la lista)
    const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
    if (route.name === current || event.defaultPrevented) return;

    // Desde el Inicio, Calcular abre con la herramienta y los colores del grano que se ve
    const grain = current === "index" ? homeGrain() : undefined;
    if (route.name === "calcular" && grain) {
      router.navigate({ pathname: "/calcular", params: { grain, tool: toolForGrain(grain) } });
      return;
    }
    navigateToTab(route.key);
  }

  // Ancho de cada ítem, para saber hasta dónde deslizar el fondo marcado
  const [slot, setSlot] = useState(0);
  const x = useSharedValue(0);
  const placed = useRef(false);

  useEffect(() => {
    if (slot === 0 || activeIndex < 0) return;
    const to = activeIndex * slot;
    if (!placed.current || reduceMotion) {
      // La primera vez (o con "Reducir movimiento") va directo, sin deslizar
      x.set(to);
      placed.current = true;
    } else {
      // Resorte firme: llega rápido y casi sin rebote
      x.set(withSpring(to, { damping: 18, stiffness: 220, mass: 0.9 }));
    }
  }, [activeIndex, slot, reduceMotion, x]);

  const navBg = useBarColor("navBg", "backgroundColor");
  const activeBg = useBarColor("bg", "backgroundColor");
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return (
    <Animated.View
      style={[styles.bar, { bottom: insets.bottom + 10 }, navBg]}
      onLayout={(e) => setSlot((e.nativeEvent.layout.width - PAD * 2) / items.length)}
      accessibilityRole="tablist"
    >
      {/* Fondo del ítem marcado: uno solo, que se desliza */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.highlight,
          { width: slot, opacity: slot > 0 && activeIndex >= 0 ? 1 : 0 },
          activeBg,
          slide,
        ]}
      />
      {items.map((item, i) => (
        <NavItem
          key={item.label}
          item={item}
          label={t(`nav.${item.label}`)}
          active={i === activeIndex}
          palette={palette}
          reduceMotion={reduceMotion}
          onPress={() => open(item)}
        />
      ))}
    </Animated.View>
  );
}

type NavItemProps = {
  item: Item;
  label: string;
  active: boolean;
  palette: GrainPalette;
  reduceMotion: boolean;
  onPress: () => void;
};

function NavItem({ item, label, active, palette, reduceMotion, onPress }: NavItemProps) {
  // 0 = apagado, 1 = marcado
  const on = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    const to = active ? 1 : 0;
    on.set(reduceMotion ? to : withTiming(to, { duration: FADE_MS }));
  }, [active, reduceMotion, on]);

  const labelColor = useBarItemColor(on);
  const onLayer = useAnimatedStyle(() => ({ opacity: on.get() }));
  const offLayer = useAnimatedStyle(() => ({ opacity: 1 - on.get() }));

  return (
    <Pressable
      onPress={item.section ? onPress : undefined}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      style={styles.slot}
    >
      <View style={styles.item}>
        {/* Dos íconos encimados (apagado y marcado) que se cruzan */}
        <View style={styles.icon}>
          <Animated.View style={[StyleSheet.absoluteFill, offLayer]}>
            <Icon name={item.icon} size={20} color={palette.navOff} />
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, onLayer]}>
            <Icon name={item.icon} size={20} color={palette.ink} />
          </Animated.View>
        </View>
        <Animated.Text style={[styles.label, labelColor]} numberOfLines={1}>
          {label}
        </Animated.Text>
      </View>
    </Pressable>
  );
}

export function navSpace(bottomInset: number) {
  return NAV_HEIGHT + bottomInset + 24;
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    left: 16,
    right: 16,
    height: NAV_HEIGHT,
    borderRadius: NAV_HEIGHT / 2,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: PAD,
  },
  slot: { flex: 1, height: "100%", justifyContent: "center" },
  item: {
    height: ITEM_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  icon: { width: 20, height: 20 },
  highlight: {
    position: "absolute",
    left: PAD,
    top: PAD,
    height: ITEM_HEIGHT,
    borderRadius: ITEM_HEIGHT / 2,
  },
  label: { fontFamily: fonts.bodySemi, fontSize: 11 },
});
