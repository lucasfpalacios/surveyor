/**
 * La barra de estado (hora, batería) en claro u oscuro según la paleta.
 * Solo la pone la pantalla que se está viendo: las secciones quedan abiertas
 * por detrás y, si no, la última en abrirse ganaría aunque no se vea.
 */
import { StatusBar } from "expo-status-bar";
import { useIsFocused } from "expo-router";

import { isDark, type GrainPalette } from "@/theme";

export function ScreenStatusBar({ palette }: { palette: GrainPalette }) {
  const focused = useIsFocused();
  return focused ? <StatusBar style={isDark(palette) ? "light" : "dark"} /> : null;
}
