/**
 * Tal cual (TC) a sustancia seca (SSS).
 * Dos campos (valor tal cual y humedad) que se completan con el teclado de abajo;
 * ⇅ pasa de un campo al otro.
 */
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { dryMatter } from "@/lib/calc/dryMatter";
import { applyKey } from "@/lib/calc/keypad";
import { formatDecimal, formatTyped, parseTyped } from "@/lib/format";
import { fonts, type GrainPalette } from "@/theme";

import { Keypad } from "./Keypad";

type Field = "asIs" | "moisture";

export function SssTool({ palette: p }: { palette: GrainPalette }) {
  const [asIs, setAsIs] = useState("");
  const [moisture, setMoisture] = useState("");
  const [active, setActive] = useState<Field>("asIs");

  const tc = parseTyped(asIs);
  const h = parseTyped(moisture);
  const result = dryMatter(tc, h);

  return (
    <View style={styles.wrap}>
      <View style={styles.top}>
        <View style={styles.fields}>
          <FieldBox
            label="Valor tal cual (%)"
            value={formatTyped(asIs)}
            active={active === "asIs"}
            onPress={() => setActive("asIs")}
            palette={p}
          />
          <FieldBox
            label="Humedad (%)"
            value={formatTyped(moisture)}
            active={active === "moisture"}
            onPress={() => setActive("moisture")}
            palette={p}
          />
        </View>

        <View style={[styles.result, { backgroundColor: p.ink }]}>
          <Text style={[styles.resultLabel, { color: p.bg }]}>Sobre sustancia seca</Text>
          <Text
            style={[styles.resultValue, { color: p.bg }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            accessibilityLiveRegion="polite"
          >
            {result === null ? "—" : `${formatDecimal(result, { max: 2, min: 2 })} %`}
          </Text>
          <Text style={[styles.formula, { color: p.bg }]}>
            {result === null
              ? "La humedad tiene que ser menor a 100 %."
              : `${formatDecimal(tc)} × 100 / (100 − ${formatDecimal(h)})`}
          </Text>
        </View>
      </View>

      <Keypad
        onKey={(key) =>
          active === "asIs"
            ? setAsIs((v) => applyKey(v, key))
            : setMoisture((v) => applyKey(v, key))
        }
        onSwap={() => setActive((f) => (f === "asIs" ? "moisture" : "asIs"))}
        swapLabel="Pasar al otro campo"
        palette={p}
      />
    </View>
  );
}

type FieldProps = {
  label: string;
  value: string;
  active: boolean;
  onPress: () => void;
  palette: GrainPalette;
};

function FieldBox({ label, value, active, onPress, palette: p }: FieldProps) {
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
      <Text style={[styles.fieldLabel, { color: p.ink }]}>{label}</Text>
      <Text style={[styles.fieldValue, { color: p.ink }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: "space-between", gap: 16 },
  top: { gap: 12 },
  fields: { flexDirection: "row", gap: 10 },
  field: { flex: 1, borderRadius: 22, borderWidth: 2, paddingHorizontal: 14, paddingVertical: 12 },
  fieldLabel: { fontFamily: fonts.bodySemi, fontSize: 13, opacity: 0.75 },
  fieldValue: { fontFamily: fonts.title, fontSize: 28, letterSpacing: -0.5, marginTop: 4 },
  result: { borderRadius: 28, padding: 18 },
  resultLabel: { fontFamily: fonts.bodySemi, fontSize: 14, opacity: 0.8 },
  resultValue: { fontFamily: fonts.title, fontSize: 44, letterSpacing: -1.5, marginTop: 4 },
  formula: { fontFamily: fonts.bodyMedium, fontSize: 14, marginTop: 6, opacity: 0.8 },
});
