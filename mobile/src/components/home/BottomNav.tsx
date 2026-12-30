/**
 * Barra de navegación flotante con forma de píldora.
 * Por ahora solo de vista: Inicio está marcado y el resto todavía no abre nada.
 */
import { Pressable, StyleSheet } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, type IconName } from "@/components/Icon";
import { fonts, type GrainPalette } from "@/theme";

import { useGrainColor } from "./GrainColors";

const items: { icon: IconName; label: string }[] = [
  { icon: "home", label: "Inicio" },
  { icon: "contracts", label: "Contratos" },
  { icon: "calculate", label: "Calcular" },
  { icon: "saved", label: "Guardados" },
];

/** Alto de la barra, para dejar lugar abajo del contenido */
export const NAV_HEIGHT = 68;

export function BottomNav({ palette }: { palette: GrainPalette }) {
  const insets = useSafeAreaInsets();
  const navBg = useGrainColor("navBg", "backgroundColor");
  const activeBg = useGrainColor("bg", "backgroundColor");
  const activeText = useGrainColor("ink");
  const offText = useGrainColor("navOff");

  return (
    <Animated.View style={[styles.bar, { bottom: insets.bottom + 10 }, navBg]}>
      {items.map((item, i) => {
        const active = i === 0;
        return (
          <Pressable
            key={item.label}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={styles.slot}
          >
            <Animated.View style={[styles.item, active && activeBg]}>
              <Icon
                name={item.icon}
                size={20}
                color={active ? palette.ink : palette.navOff}
              />
              <Animated.Text
                style={[styles.label, active ? activeText : offText]}
                numberOfLines={1}
              >
                {item.label}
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
  label: { fontFamily: fonts.bodySemi, fontSize: 11 },
});
