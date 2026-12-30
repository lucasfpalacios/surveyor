/**
 * El color del grano: cada mercadería tiene su paleta.
 * Toda la app toma estos colores según el grano que se está viendo.
 * Valores tomados del diseño aprobado con Kevin.
 */
export type GrainId = "soja" | "maiz" | "trigo" | "girasol" | "sorgo" | "cebada";

export type GrainPalette = {
  /** Fondo de toda la pantalla */
  bg: string;
  /** Texto y elementos principales */
  ink: string;
  /** Superficies suaves (pestañas inactivas, chips) */
  soft: string;
  /** Tarjetas */
  card: string;
  /** Superficies secundarias */
  soft2: string;
  /** Líneas divisorias */
  line: string;
  /** Resaltado (búsquedas, acentos) */
  highlight: string;
  /** Fondo de la barra de navegación inferior */
  navBg: string;
  /** Íconos inactivos de la barra de navegación */
  navOff: string;
};

export const grains: Record<GrainId, GrainPalette> = {
  soja: {
    bg: "#CBD75C", ink: "#1B2106",
    soft: "rgba(255,255,255,0.38)", card: "rgba(255,255,255,0.58)", soft2: "rgba(255,255,255,0.40)",
    line: "rgba(27,33,6,0.12)", highlight: "rgba(255,255,255,0.70)",
    navBg: "#1B2106", navOff: "rgba(255,255,255,0.55)",
  },
  maiz: {
    bg: "#F6B417", ink: "#2A1900",
    soft: "rgba(255,255,255,0.34)", card: "rgba(255,255,255,0.55)", soft2: "rgba(255,255,255,0.40)",
    line: "rgba(42,25,0,0.12)", highlight: "rgba(255,255,255,0.70)",
    navBg: "#2A1900", navOff: "rgba(255,255,255,0.55)",
  },
  trigo: {
    bg: "#E8873A", ink: "#2B1300",
    soft: "rgba(255,255,255,0.30)", card: "rgba(255,255,255,0.55)", soft2: "rgba(255,255,255,0.35)",
    line: "rgba(43,19,0,0.14)", highlight: "#FFD9B0",
    navBg: "#2B1300", navOff: "rgba(255,255,255,0.55)",
  },
  girasol: {
    bg: "#2A2A31", ink: "#F4F1E8",
    soft: "rgba(255,255,255,0.10)", card: "rgba(255,255,255,0.08)", soft2: "rgba(255,255,255,0.12)",
    line: "rgba(255,255,255,0.12)", highlight: "rgba(246,180,23,0.50)",
    navBg: "#F4F1E8", navOff: "rgba(42,42,49,0.55)",
  },
  sorgo: {
    bg: "#B5452A", ink: "#FFF4EC",
    soft: "rgba(255,255,255,0.16)", card: "rgba(255,255,255,0.14)", soft2: "rgba(255,255,255,0.18)",
    line: "rgba(255,255,255,0.18)", highlight: "#FFD9B0",
    navBg: "#FFF4EC", navOff: "rgba(90,26,8,0.55)",
  },
  cebada: {
    bg: "#E7D99A", ink: "#2A2410",
    soft: "rgba(255,255,255,0.42)", card: "rgba(255,255,255,0.60)", soft2: "rgba(255,255,255,0.45)",
    line: "rgba(42,36,16,0.12)", highlight: "#FFFFFF",
    navBg: "#2A2410", navOff: "rgba(255,255,255,0.55)",
  },
};

/** Orden en que aparecen en el carrusel del inicio */
export const grainOrder: GrainId[] = ["soja", "maiz", "trigo", "girasol", "sorgo", "cebada"];

/** ¿El fondo del grano es oscuro? (para poner la hora y la batería en blanco) */
export function isDark(palette: GrainPalette) {
  const hex = palette.ink.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  // Si la tinta es clara, el fondo es oscuro
  return 0.299 * r + 0.587 * g + 0.114 * b > 160;
}
