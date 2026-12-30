/**
 * Conversor de dos filas, como el de monedas del iPhone:
 * arriba el número que se escribe, abajo el resultado en la otra unidad.
 * Tocando una unidad se elige otra; ⇅ las da vuelta.
 */
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Icon } from "@/components/Icon";
import { useLang } from "@/i18n";
import { applyKey } from "@/lib/calc/keypad";
import { formatDecimal, formatTyped, parseTyped } from "@/lib/format";
import { fonts, type GrainPalette } from "@/theme";

import { Keypad } from "./Keypad";
import { UnitPicker } from "./UnitPicker";
import { shortName, type ConverterConfig, type UnitKey } from "./units";

type Props<U extends UnitKey> = {
  config: ConverterConfig<U>;
  initialFrom: U;
  initialTo: U;
  /** Línea chica debajo de la tarjeta, ej. "1 lb/bushel = 1,2872 kg/hl" */
  factorLine: (from: U, to: U) => string;
  palette: GrainPalette;
};

export function ConverterTool<U extends UnitKey>({
  config,
  initialFrom,
  initialTo,
  factorLine,
  palette: p,
}: Props<U>) {
  const { t, lang } = useLang();
  const [raw, setRaw] = useState("");
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  // Qué chip se tocó: el de arriba ("from"), el de abajo ("to") o ninguno
  const [picking, setPicking] = useState<"from" | "to" | null>(null);

  const result = config.convert(parseTyped(raw), from, to);

  function swap() {
    setFrom(to);
    setTo(from);
  }

  return (
    <View style={styles.wrap}>
      <View>
        <View style={[styles.card, { backgroundColor: p.card }]}>
          <Row
            value={formatTyped(raw, lang)}
            unit={shortName(t, from)}
            onPickUnit={() => setPicking("from")}
            palette={p}
          />

          <View style={styles.middle}>
            <Pressable
              onPress={swap}
              accessibilityRole="button"
              accessibilityLabel={t("calc.swapUnits")}
              style={({ pressed }) => [
                styles.swap,
                { backgroundColor: p.ink },
                pressed && styles.pressed,
              ]}
            >
              <Icon name="swap" size={18} color={p.bg} />
            </Pressable>
            <View style={[styles.line, { backgroundColor: p.line }]} />
          </View>

          <Row
            value={formatDecimal(result, lang, { max: config.decimals })}
            unit={shortName(t, to)}
            onPickUnit={() => setPicking("to")}
            dimmed
            palette={p}
          />
        </View>

        <Text style={[styles.factor, { color: p.ink }]}>{factorLine(from, to)}</Text>
      </View>

      <Keypad
        onKey={(key) => setRaw((r) => applyKey(r, key))}
        onSwap={swap}
        swapLabel={t("calc.swapUnits")}
        palette={p}
      />

      <UnitPicker
        visible={picking !== null}
        title={picking === "to" ? t("calc.convertTo") : t("calc.convertFrom")}
        options={config.options}
        selected={picking === "to" ? to : from}
        onPick={(unit) => {
          // Si se elige la misma unidad que la otra fila, se dan vuelta
          if (picking === "to") {
            if (unit === from) setFrom(to);
            setTo(unit);
          } else {
            if (unit === to) setTo(from);
            setFrom(unit);
          }
        }}
        onClose={() => setPicking(null)}
        palette={p}
      />
    </View>
  );
}

type RowProps = {
  value: string;
  unit: string;
  onPickUnit: () => void;
  dimmed?: boolean;
  palette: GrainPalette;
};

function Row({ value, unit, onPickUnit, dimmed, palette: p }: RowProps) {
  const { t } = useLang();
  return (
    <View style={styles.row}>
      <Text
        style={[styles.value, { color: p.ink }, dimmed && styles.dimmed]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.5}
        accessibilityLiveRegion={dimmed ? "polite" : undefined}
      >
        {value}
      </Text>
      <Pressable
        onPress={onPickUnit}
        accessibilityRole="button"
        accessibilityLabel={t("calc.unitButton", { unit })}
        style={({ pressed }) => [styles.chip, { backgroundColor: p.soft }, pressed && styles.pressed]}
      >
        <Text style={[styles.chipText, { color: p.ink }]}>{unit}</Text>
        <Icon name="expand" size={14} color={p.ink} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: "space-between", gap: 16 },
  card: { borderRadius: 28, paddingHorizontal: 18, paddingVertical: 16 },
  row: { alignItems: "flex-end", gap: 8 },
  value: { fontFamily: fonts.title, fontSize: 40, letterSpacing: -1, textAlign: "right", alignSelf: "stretch" },
  dimmed: { opacity: 0.55 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    height: 34,
    borderRadius: 17,
    paddingHorizontal: 14,
  },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 14 },
  middle: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 10 },
  swap: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  line: { flex: 1, height: 1 },
  factor: { fontFamily: fonts.bodyMedium, fontSize: 13, textAlign: "center", marginTop: 10, opacity: 0.75 },
  pressed: { opacity: 0.6 },
});
