/**
 * Los colores de la barra de abajo.
 *
 * La barra está una sola vez, por encima de las secciones. Cada sección, al abrirse,
 * le dice qué colores usa, y la barra pasa de unos a otros en un cuarto de segundo.
 * En el Inicio la barra además sigue al carrusel mientras se desliza.
 */
import { useFocusEffect } from "expo-router";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  interpolateColor,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { grains, type GrainPalette } from "@/theme";

/** Los colores de la paleta que usa la barra (y el fondo de atrás) */
type BarKey = "bg" | "ink" | "navBg" | "navOff";
type BarColorSet = Record<BarKey, string>;
type ColorProp = "color" | "backgroundColor";

const KEYS: BarKey[] = ["bg", "ink", "navBg", "navOff"];

/** Tiempo del cambio de colores entre secciones */
const PALETTE_MS = 250;

type BarColorsValue = {
  /** Paletas de la sección visible (varias en el Inicio, una en el resto) */
  palettes: SharedValue<GrainPalette[]>;
  /** Posición dentro de esas paletas (en el Inicio, la del carrusel) */
  progress: SharedValue<number>;
  /** Colores que tenía la barra antes del cambio de sección */
  from: SharedValue<BarColorSet>;
  /** Avance del cambio: 0 = colores de antes, 1 = colores nuevos */
  blend: SharedValue<number>;
  /** Paleta del grano visible, para lo que no se puede animar (los íconos) */
  palette: GrainPalette;
  /** Una sección se abrió: pasar a sus colores */
  show: (palettes: GrainPalette[], palette: GrainPalette, at?: number) => void;
  /** El Inicio cambió de grano sin cambiar de sección */
  setPalette: (palette: GrainPalette) => void;
  /** Grano que se ve en el Inicio: Calcular abre con su herramienta y colores */
  homeGrain: () => string | undefined;
  setHomeGrain: (id: string | undefined) => void;
  reduceMotion: boolean;
};

const BarColorsContext = createContext<BarColorsValue | null>(null);

/** El color que se ve ahora para una clave (sirve en el hilo de animación y fuera de él) */
function colorNow(
  key: BarKey,
  palettes: GrainPalette[],
  progress: number,
  from: BarColorSet,
  blend: number,
) {
  "worklet";
  const target =
    palettes.length < 2
      ? palettes[0][key]
      : interpolateColor(
          progress,
          palettes.map((_, i) => i),
          palettes.map((p) => p[key]),
        );
  return blend >= 1 ? target : interpolateColor(blend, [0, 1], [from[key], target]);
}

function colorsOf(p: GrainPalette): BarColorSet {
  return { bg: p.bg, ink: p.ink, navBg: p.navBg, navOff: p.navOff };
}

export function BarColorsProvider({ children }: { children: ReactNode }) {
  const start = grains.maiz;
  const palettes = useSharedValue<GrainPalette[]>([start]);
  const progress = useSharedValue(0);
  const from = useSharedValue<BarColorSet>(colorsOf(start));
  const blend = useSharedValue(1);
  const [palette, setPalette] = useState<GrainPalette>(start);
  const grainRef = useRef<string | undefined>(undefined);
  const reduceMotion = useReducedMotion();

  const show = useCallback(
    (next: GrainPalette[], nextPalette: GrainPalette, at = 0) => {
      // Guardar los colores que se ven ahora, para salir desde ahí
      const now = {} as BarColorSet;
      for (const key of KEYS) {
        now[key] = colorNow(key, palettes.get(), progress.get(), from.get(), blend.get());
      }
      from.set(now);
      palettes.set(next);
      progress.set(at);
      setPalette(nextPalette);
      if (reduceMotion) {
        blend.set(1);
      } else {
        blend.set(0);
        blend.set(withTiming(1, { duration: PALETTE_MS }));
      }
    },
    [palettes, progress, from, blend, reduceMotion],
  );

  const homeGrain = useCallback(() => grainRef.current, []);
  const setHomeGrain = useCallback((id: string | undefined) => {
    grainRef.current = id;
  }, []);

  const value = useMemo(
    () => ({
      palettes,
      progress,
      from,
      blend,
      palette,
      show,
      setPalette,
      homeGrain,
      setHomeGrain,
      reduceMotion,
    }),
    [palettes, progress, from, blend, palette, show, homeGrain, setHomeGrain, reduceMotion],
  );

  return <BarColorsContext.Provider value={value}>{children}</BarColorsContext.Provider>;
}

export function useBarColors() {
  const ctx = useContext(BarColorsContext);
  if (!ctx) throw new Error("useBarColors tiene que usarse dentro de <BarColorsProvider>");
  return ctx;
}

/** Estilo animado con un color de la barra. Ej.: useBarColor("navBg", "backgroundColor") */
export function useBarColor(key: BarKey, prop: ColorProp = "color") {
  const { palettes, progress, from, blend } = useBarColors();
  return useAnimatedStyle(() => {
    const color = colorNow(key, palettes.get(), progress.get(), from.get(), blend.get());
    return prop === "color" ? { color } : { backgroundColor: color };
  });
}

/** Para secciones de un solo color: al abrirse, la barra toma esa paleta */
export function useBarPalette(palette: GrainPalette) {
  const { show } = useBarColors();
  useFocusEffect(
    useCallback(() => {
      show([palette], palette);
    }, [show, palette]),
  );
}

/**
 * Para el Inicio: la barra sigue al carrusel mientras esta sección está abierta.
 * `palette` y `grainId` son los del grano más cercano al centro.
 */
export function useBarCarousel(
  palettes: GrainPalette[],
  carousel: SharedValue<number>,
  palette: GrainPalette,
  grainId: string,
) {
  const { show, progress, setPalette, setHomeGrain } = useBarColors();
  // true mientras el Inicio es la sección visible
  const following = useSharedValue(false);

  useFocusEffect(
    useCallback(() => {
      show(palettes, palettes[Math.round(carousel.get())] ?? palettes[0], carousel.get());
      following.set(true);
      return () => following.set(false);
    }, [show, palettes, carousel, following]),
  );

  // Copiar la posición del carrusel a la barra, cuadro a cuadro
  useAnimatedReaction(
    () => carousel.get(),
    (value) => {
      if (following.get()) progress.set(value);
    },
  );

  useFocusEffect(
    useCallback(() => {
      setPalette(palette);
      setHomeGrain(grainId);
    }, [setPalette, setHomeGrain, palette, grainId]),
  );
}

/**
 * Color animado del texto de un ítem: `on` va de 0 (apagado) a 1 (marcado)
 * y mezcla el color apagado con el de tinta de la paleta que se ve.
 */
export function useBarItemColor(on: SharedValue<number>) {
  const { palettes, progress, from, blend } = useBarColors();
  return useAnimatedStyle(() => {
    const list = palettes.get();
    const ink = colorNow("ink", list, progress.get(), from.get(), blend.get());
    const off = colorNow("navOff", list, progress.get(), from.get(), blend.get());
    return { color: interpolateColor(on.get(), [0, 1], [off, ink]) };
  });
}
