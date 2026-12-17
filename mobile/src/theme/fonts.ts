import {
  Unbounded_600SemiBold,
  Unbounded_700Bold,
} from "@expo-google-fonts/unbounded";
import {
  Onest_400Regular,
  Onest_500Medium,
  Onest_600SemiBold,
  Onest_700Bold,
} from "@expo-google-fonts/onest";

/**
 * Tipografías del diseño:
 * - Unbounded para títulos (ancha, con carácter).
 * - Onest para el resto del texto.
 */
export const fontFiles = {
  Unbounded_600SemiBold,
  Unbounded_700Bold,
  Onest_400Regular,
  Onest_500Medium,
  Onest_600SemiBold,
  Onest_700Bold,
};

export const fonts = {
  title: "Unbounded_700Bold",
  titleSemi: "Unbounded_600SemiBold",
  body: "Onest_400Regular",
  bodyMedium: "Onest_500Medium",
  bodySemi: "Onest_600SemiBold",
  bodyBold: "Onest_700Bold",
} as const;
