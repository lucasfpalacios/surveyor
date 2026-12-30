/**
 * Teclado numérico propio de Calcular (en lugar del teclado del teléfono).
 *   7 8 9 ⌫
 *   4 5 6 ⇅
 *   1 2 3 AC
 *   0 00 , =
 * La tecla decimal muestra la coma o el punto según el idioma.
 * "=" está solo por diseño: no hace nada.
 */
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Icon } from "@/components/Icon";
import { useLang } from "@/i18n";
import type { TypingKey } from "@/lib/calc/keypad";
import { decimalSeparator } from "@/lib/format";
import { fonts, type GrainPalette } from "@/theme";

type Key = TypingKey | "swap" | "equals";

const rows: Key[][] = [
  ["7", "8", "9", "back"],
  ["4", "5", "6", "swap"],
  ["1", "2", "3", "clear"],
  ["0", "00", "decimal", "equals"],
];

type Props = {
  onKey: (key: TypingKey) => void;
  onSwap: () => void;
  /** Qué dice la tecla ⇅ para los lectores de pantalla */
  swapLabel: string;
  palette: GrainPalette;
};

export function Keypad({ onKey, onSwap, swapLabel, palette: p }: Props) {
  const { t, lang } = useLang();
  const labels: Record<"back" | "clear" | "decimal" | "equals", string> = {
    back: t("calc.keys.back"),
    clear: t("calc.keys.clear"),
    decimal: t("calc.keys.decimal"),
    equals: t("calc.keys.equals"),
  };

  return (
    <View style={styles.pad}>
      {rows.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map((key) => {
            const isAction = key === "back" || key === "swap" || key === "clear";
            const isEquals = key === "equals";
            return (
              <Pressable
                key={key}
                disabled={isEquals}
                onPress={() => (key === "swap" ? onSwap() : !isEquals && onKey(key))}
                accessibilityRole="button"
                accessibilityLabel={key === "swap" ? swapLabel : (labels[key as keyof typeof labels] ?? key)}
                style={({ pressed }) => [
                  styles.key,
                  { backgroundColor: isAction ? p.soft : p.card },
                  isEquals && { backgroundColor: p.soft2, opacity: 0.5 },
                  pressed && styles.pressed,
                ]}
              >
                {key === "back" ? (
                  <Icon name="backspace" size={22} color={p.ink} />
                ) : key === "swap" ? (
                  <Icon name="swap" size={22} color={p.ink} />
                ) : (
                  <Text style={[styles.text, isAction && styles.small, { color: p.ink }]}>
                    {key === "clear"
                      ? "AC"
                      : key === "equals"
                        ? "="
                        : key === "decimal"
                          ? decimalSeparator(lang)
                          : key}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { gap: 8 },
  row: { flexDirection: "row", gap: 8 },
  key: {
    flex: 1,
    height: 56,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { fontFamily: fonts.titleSemi, fontSize: 22 },
  small: { fontFamily: fonts.bodyBold, fontSize: 17 },
  pressed: { opacity: 0.6 },
});
