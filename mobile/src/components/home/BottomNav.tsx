/**
 * Barra de navegación flotante con forma de píldora.
 * Inicio, Contratos y Calcular abren su pantalla; Guardados todavía no.
 * Cada pantalla le dice a la barra cuál es su sección (`current`), y esa queda marcada.
 */
import { router, type Href } from "expo-router";
import { Pressable, StyleSheet } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, type IconName } from "@/components/Icon";
import { useLang } from "@/i18n";
import { toolForGrain } from "@/lib/calc/tools";
import { fonts, type GrainPalette } from "@/theme";

import { useGrainColor } from "./GrainColors";

type Section = "/" | "/contratos" | "/calcular";

type Item = { icon: IconName; label: "home" | "contracts" | "calculate" | "saved"; path?: Section };

const items: Item[] = [
  { icon: "home", label: "home", path: "/" },
  { icon: "contracts", label: "contracts", path: "/contratos" },
  { icon: "calculate", label: "calculate", path: "/calcular" },
  { icon: "saved", label: "saved" },
];

/** Alto de la barra, para dejar lugar abajo del contenido */
export const NAV_HEIGHT = 68;

type Props = {
  /** Sección de la pantalla que muestra la barra */
  current: Section;
  /** true en una página interna de la sección (ej. el detalle de un contrato) */
  nested?: boolean;
  palette: GrainPalette;
  /** Grano que se está viendo: Calcular abre con su herramienta y sus colores */
  grainId?: string;
};

export function BottomNav({ current, nested = false, palette, grainId }: Props) {
  const insets = useSafeAreaInsets();
  const { t } = useLang();

  function open(path: Item["path"]) {
    if (!path) return;
    if (path === current) {
      // Desde una página interna, vuelve al principio de la sección
      if (nested) router.dismissTo(path);
      return;
    }
    if (path === "/") {
      // Vuelve al Inicio que ya está abierto, sin apilar otro
      router.dismissTo("/");
      return;
    }
    if (path === "/contratos") {
      router.push("/contratos");
      return;
    }
    const href: Href = grainId
      ? { pathname: "/calcular", params: { grain: grainId, tool: toolForGrain(grainId) } }
      : "/calcular";
    router.push(href);
  }

  const navBg = useGrainColor("navBg", "backgroundColor");
  const activeBg = useGrainColor("bg", "backgroundColor");
  const activeText = useGrainColor("ink");
  const offText = useGrainColor("navOff");

  return (
    <Animated.View style={[styles.bar, { bottom: insets.bottom + 10 }, navBg]}>
      {items.map((item) => {
        const active = item.path === current;
        return (
          <Pressable
            key={item.label}
            onPress={() => open(item.path)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={styles.slot}
          >
            <Animated.View style={styles.item}>
              {/* Fondo del ítem marcado: se crea y se borra (un color animado que solo
                  se quita del estilo queda pegado en la vista) */}
              {active && <Animated.View style={[styles.highlight, activeBg]} />}
              <Icon
                name={item.icon}
                size={20}
                color={active ? palette.ink : palette.navOff}
              />
              <Animated.Text
                // Cambiar la clave recrea el texto, así no queda pegado el color anterior
                key={active ? "on" : "off"}
                style={[styles.label, active ? activeText : offText]}
                numberOfLines={1}
              >
                {t(`nav.${item.label}`)}
              </Animated.Text>
            </Animated.View>
          </Pressable>
        );
      })}
    </Animated.View>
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
    paddingHorizontal: 6,
  },
  slot: { flex: 1, height: "100%", justifyContent: "center" },
  item: {
    height: NAV_HEIGHT - 12,
    borderRadius: (NAV_HEIGHT - 12) / 2,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  highlight: { ...StyleSheet.absoluteFill, borderRadius: (NAV_HEIGHT - 12) / 2 },
  label: { fontFamily: fonts.bodySemi, fontSize: 11 },
});
