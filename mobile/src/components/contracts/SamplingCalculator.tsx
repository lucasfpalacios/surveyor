/**
 * Muestreo · toma de incrementos: cuántas tomas hacen falta para un lote.
 * Los dos campos se completan con el teclado de Calcular; ⇅ pasa de un campo al otro.
 */
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { FieldBox } from "@/components/calc/FieldBox";
import { Keypad } from "@/components/calc/Keypad";
import { useLang } from "@/i18n";
import { applyKey } from "@/lib/calc/keypad";
import { samplingIncrements } from "@/lib/calc/sampling";
import { formatDecimal, formatTyped, parseTyped } from "@/lib/format";
import { fonts, type GrainPalette } from "@/theme";

type Field = "lot" | "perIncrement";

export function SamplingCalculator({ palette: p }: { palette: GrainPalette }) {
  const { t, lang } = useLang();
  const [lot, setLot] = useState("");
  const [perIncrement, setPerIncrement] = useState("500");
  const [active, setActive] = useState<Field>("lot");

  const lotTonnes = parseTyped(lot);
  const tonnes = parseTyped(perIncrement);
  const result = samplingIncrements(lotTonnes, tonnes);

  return (
    <View style={styles.wrap}>
      <Text style={[styles.title, { color: p.ink }]}>{t("contracts.sampling.title")}</Text>

      <View style={styles.fields}>
        <FieldBox
          label={t("contracts.sampling.lot")}
          value={formatTyped(lot, lang)}
          active={active === "lot"}
          onPress={() => setActive("lot")}
          palette={p}
        />
        <FieldBox
          label={t("contracts.sampling.perIncrement")}
          value={formatTyped(perIncrement, lang)}
          active={active === "perIncrement"}
          onPress={() => setActive("perIncrement")}
          palette={p}
        />
      </View>

      <View style={[styles.result, { backgroundColor: p.ink }]}>
        <Text style={[styles.resultLabel, { color: p.bg }]}>{t("contracts.sampling.result")}</Text>
        <Text style={[styles.resultValue, { color: p.bg }]} accessibilityLiveRegion="polite">
          {result === null ? "—" : formatDecimal(result, lang)}
        </Text>
        <Text style={[styles.formula, { color: p.bg }]}>
          {result === null
            ? t("contracts.sampling.missing")
            : t("contracts.sampling.formula", {
                lot: formatDecimal(lotTonnes, lang),
                per: formatDecimal(tonnes, lang),
              })}
        </Text>
      </View>

      <Text style={[styles.note, { color: p.ink }]}>{t("contracts.sampling.note")}</Text>

      <Keypad
        onKey={(key) =>
          active === "lot"
            ? setLot((v) => applyKey(v, key))
            : setPerIncrement((v) => applyKey(v, key))
        }
        onSwap={() => setActive((f) => (f === "lot" ? "perIncrement" : "lot"))}
        swapLabel={t("calc.nextField")}
        palette={p}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  title: { fontFamily: fonts.titleSemi, fontSize: 18 },
  fields: { flexDirection: "row", gap: 10 },
  result: { borderRadius: 28, padding: 18 },
  resultLabel: { fontFamily: fonts.bodySemi, fontSize: 14, opacity: 0.8 },
  resultValue: { fontFamily: fonts.title, fontSize: 44, letterSpacing: -1.5, marginTop: 4 },
  formula: { fontFamily: fonts.bodyMedium, fontSize: 14, marginTop: 6, opacity: 0.8 },
  note: { fontFamily: fonts.body, fontSize: 13, textAlign: "center", opacity: 0.7 },
});
