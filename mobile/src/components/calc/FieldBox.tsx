/**
 * Campo numérico que se completa con el teclado de Calcular (no con el del teléfono).
 * El campo marcado lleva borde: ahí escribe el teclado.
 */
import { Pressable, StyleSheet, Text } from "react-native";

import { fonts, type GrainPalette } from "@/theme";

type Props = {
  label: string;
  value: string;
  active: boolean;
  onPress: () => void;
  palette: GrainPalette;
};

export function FieldBox({ label, value, active, onPress, palette: p }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      accessibilityState={{ selected: active }}
      style={[
        styles.field,
        { backgroundColor: p.card, borderColor: active ? p.ink : "transparent" },
      ]}
    >
      <Text style={[styles.label, { color: p.ink }]}>{label}</Text>
      <Text style={[styles.value, { color: p.ink }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, borderRadius: 22, borderWidth: 2, paddingHorizontal: 14, paddingVertical: 12 },
  label: { fontFamily: fonts.bodySemi, fontSize: 13, opacity: 0.75 },
  value: { fontFamily: fonts.title, fontSize: 28, letterSpacing: -0.5, marginTop: 4 },
});
