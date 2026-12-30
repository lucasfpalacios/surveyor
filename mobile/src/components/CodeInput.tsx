/**
 * Casilleros del código de invitación: 6 caracteres, como ABC-123.
 * Hay un campo de texto invisible que recibe el teclado; los casilleros solo muestran.
 */
import { useRef } from "react";
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance } from "react-native";

import { useLang } from "@/i18n";
import { fonts, type GrainPalette } from "@/theme";

export const CODE_LENGTH = 6;

/** Deja solo letras y números, en mayúscula, hasta 6 */
export function cleanCode(text: string) {
  return text.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, CODE_LENGTH);
}

/** "ABC123" → "ABC-123", el formato guardado en la base de datos */
export function formatCode(clean: string) {
  return `${clean.slice(0, 3)}-${clean.slice(3)}`;
}

type Props = {
  value: string;
  onChange: (clean: string) => void;
  onSubmit: () => void;
  palette: GrainPalette;
};

export function CodeInput({ value, onChange, onSubmit, palette }: Props) {
  const { t } = useLang();
  const input = useRef<TextInputInstance>(null);
  const chars = Array.from({ length: CODE_LENGTH }, (_, i) => value[i] ?? "");

  return (
    <Pressable
      onPress={() => input.current?.focus()}
      accessibilityLabel={t("login.codeLabel")}
      style={styles.row}
    >
      {chars.map((char, i) => (
        <View key={i} style={styles.group}>
          {i === 3 && <Text style={[styles.sep, { color: palette.ink }]}>–</Text>}
          <View
            style={[
              styles.box,
              { backgroundColor: palette.card },
              i === value.length && { borderWidth: 2.5, borderColor: palette.ink },
            ]}
          >
            <Text style={[styles.char, { color: palette.ink }]}>{char}</Text>
          </View>
        </View>
      ))}
      <TextInput
        ref={input}
        value={value}
        onChangeText={(t) => onChange(cleanCode(t))}
        onSubmitEditing={onSubmit}
        autoCapitalize="characters"
        autoCorrect={false}
        autoComplete="off"
        maxLength={CODE_LENGTH + 1}
        returnKeyType="go"
        autoFocus
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8, marginTop: 30, alignSelf: "center" },
  group: { flexDirection: "row", gap: 8, alignItems: "center" },
  box: {
    width: 44,
    height: 58,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  char: { fontFamily: fonts.title, fontSize: 24 },
  sep: { fontFamily: fonts.bodyBold, fontSize: 20, opacity: 0.6 },
  hidden: { position: "absolute", opacity: 0, width: 1, height: 1 },
});
