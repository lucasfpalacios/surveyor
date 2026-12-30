/**
 * Selector de opciones en forma de píldora: pestañas ("Grados | Rubros")
 * y también los grados (1 / 2 / 3).
 */
import { Pressable, StyleSheet, Text, View } from "react-native";

import { fonts, type GrainPalette } from "@/theme";

type Option<T> = { value: T; label: string };

type Props<T> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  palette: GrainPalette;
  /** "tabs" ocupa todo el ancho; "chips" son botones chicos */
  variant?: "tabs" | "chips";
};

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  palette: p,
  variant = "tabs",
}: Props<T>) {
  const tabs = variant === "tabs";

  return (
    <View style={[tabs ? styles.tabs : styles.chips, tabs && { backgroundColor: p.soft }]}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={[
              tabs ? styles.tab : styles.chip,
              !tabs && { backgroundColor: p.soft },
              selected && { backgroundColor: p.ink },
            ]}
          >
            <Text
              style={[styles.label, { color: selected ? p.bg : p.ink }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: "row", padding: 4, borderRadius: 26 },
  tab: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  chips: { flexDirection: "row", gap: 8 },
  chip: {
    minWidth: 64,
    height: 40,
    borderRadius: 20,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { fontFamily: fonts.bodySemi, fontSize: 15 },
});
