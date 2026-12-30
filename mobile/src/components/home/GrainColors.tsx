/**
 * El color que cambia al deslizar.
 *
 * `progress` dice en qué página del carrusel estamos, con decimales:
 * 0 = primer grano, 1 = segundo, 0,5 = a mitad de camino entre los dos.
 * Con ese número se mezclan los colores de los dos granos, cuadro a cuadro,
 * mientras el dedo se mueve.
 */
import { createContext, useContext, useMemo, type ReactNode } from "react";
import {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";

import type { GrainPalette } from "@/theme";

type ColorKey = keyof GrainPalette;
type ColorProp = "color" | "backgroundColor" | "borderColor";

type GrainColorsValue = {
  progress: SharedValue<number>;
  palettes: GrainPalette[];
};

const GrainColorsContext = createContext<GrainColorsValue | null>(null);

export function GrainColorsProvider({
  progress,
  palettes,
  children,
}: GrainColorsValue & { children: ReactNode }) {
  const value = useMemo(() => ({ progress, palettes }), [progress, palettes]);
  return <GrainColorsContext.Provider value={value}>{children}</GrainColorsContext.Provider>;
}

/** Para pantallas sin carrusel: los colores quedan fijos en un grano */
export function FixedGrainColors({
  palette,
  children,
}: {
  palette: GrainPalette;
  children: ReactNode;
}) {
  const progress = useSharedValue(0);
  const palettes = useMemo(() => [palette], [palette]);
  return (
    <GrainColorsProvider progress={progress} palettes={palettes}>
      {children}
    </GrainColorsProvider>
  );
}

export function useGrainColors() {
  const ctx = useContext(GrainColorsContext);
  if (!ctx) throw new Error("useGrainColors tiene que usarse dentro de <GrainColorsProvider>");
  return ctx;
}

/**
 * Estilo animado: un color de la paleta (`key`) aplicado a una propiedad (`prop`).
 * Ej.: useGrainColor("ink") → el texto toma el color de tinta del grano.
 */
export function useGrainColor(key: ColorKey, prop: ColorProp = "color") {
  const { progress, palettes } = useGrainColors();
  const colors = useMemo(() => palettes.map((p) => p[key]), [palettes, key]);
  const range = useMemo(() => colors.map((_, i) => i), [colors]);

  return useAnimatedStyle(() => {
    const color =
      colors.length < 2 ? colors[0] : interpolateColor(progress.value, range, colors);
    return prop === "color"
      ? { color }
      : prop === "backgroundColor"
        ? { backgroundColor: color }
        : { borderColor: color };
  });
}

/** Se atenúa a mitad de camino entre dos granos y vuelve al llegar */
export function useSettleFade() {
  const { progress } = useGrainColors();
  return useAnimatedStyle(() => {
    const distance = Math.abs(progress.value - Math.round(progress.value));
    return { opacity: interpolate(distance, [0, 0.5], [1, 0.15]) };
  });
}
