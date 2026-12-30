/**
 * Tal cual (TC) a sustancia seca (SSS).
 * Dos campos (valor tal cual y humedad) que se completan con el teclado de abajo;
 * ⇅ pasa de un campo al otro.
 */
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useLang } from "@/i18n";
import { dryMatter } from "@/lib/calc/dryMatter";
import { applyKey } from "@/lib/calc/keypad";
import { formatDecimal, formatTyped, parseTyped } from "@/lib/format";
import { fonts, type GrainPalette } from "@/theme";

import { FieldBox } from "./FieldBox";
import { Keypad } from "./Keypad";

type Field = "asIs" | "moisture";

export function SssTool({ palette: p }: { palette: GrainPalette }) {
  const { t, lang } = useLang();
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
            label={t("calc.asIs")}
            value={formatTyped(asIs, lang)}
            active={active === "asIs"}
            onPress={() => setActive("asIs")}
            palette={p}
          />
          <FieldBox
            label={t("calc.moisture")}
            value={formatTyped(moisture, lang)}
            active={active === "moisture"}
            onPress={() => setActive("moisture")}
            palette={p}
          />
        </View>

        <View style={[styles.result, { backgroundColor: p.ink }]}>
          <Text style={[styles.resultLabel, { color: p.bg }]}>{t("calc.dryMatter")}</Text>
          <Text
            style={[styles.resultValue, { color: p.bg }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            accessibilityLiveRegion="polite"
          >
            {result === null ? "—" : `${formatDecimal(result, lang, { max: 2, min: 2 })} %`}
          </Text>
          <Text style={[styles.formula, { color: p.bg }]}>
            {result === null
              ? t("calc.moistureTooHigh")
              : `${formatDecimal(tc, lang)} × 100 / (100 − ${formatDecimal(h, lang)})`}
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
        swapLabel={t("calc.nextField")}
        palette={p}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: "space-between", gap: 16 },
  top: { gap: 12 },
  fields: { flexDirection: "row", gap: 10 },
  result: { borderRadius: 28, padding: 18 },
  resultLabel: { fontFamily: fonts.bodySemi, fontSize: 14, opacity: 0.8 },
  resultValue: { fontFamily: fonts.title, fontSize: 44, letterSpacing: -1.5, marginTop: 4 },
  formula: { fontFamily: fonts.bodyMedium, fontSize: 14, marginTop: 6, opacity: 0.8 },
});
