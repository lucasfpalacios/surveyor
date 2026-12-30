/**
 * Calcular: tal cual a sustancia seca, peso hectolítrico y unidades de peso.
 * Se abre con /calcular?tool=sss|ph|unidades&grain=soja (el grano elige los colores).
 */
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { ConverterTool } from "@/components/calc/ConverterTool";
import { SssTool } from "@/components/calc/SssTool";
import {
  defaultMassFrom,
  massConfig,
  shortName,
  testWeightConfig,
} from "@/components/calc/units";
import { BottomNav, navSpace } from "@/components/home/BottomNav";
import { GrainColorsProvider } from "@/components/home/GrainColors";
import { Segmented } from "@/components/standard/Segmented";
import { isCalcTool, type CalcTool } from "@/lib/calc/tools";
import { useLang } from "@/i18n";
import { KG_HL_PER_LB_BU } from "@/lib/calc/testWeight";
import { formatDecimal, formatNumber } from "@/lib/format";
import { fonts, grains, isDark, type GrainId } from "@/theme";

export default function Calcular() {
  const params = useLocalSearchParams<{ tool?: string; grain?: string }>();
  const grain = params.grain && params.grain in grains ? params.grain : "soja";
  const p = grains[grain as GrainId];
  const [tool, setTool] = useState<CalcTool>(isCalcTool(params.tool) ? params.tool : "sss");
  const insets = useSafeAreaInsets();
  const { t, lang } = useLang();

  const tabs: { value: CalcTool; label: string }[] = [
    { value: "sss", label: t("calc.tabs.sss") },
    { value: "ph", label: t("calc.tabs.ph") },
    { value: "unidades", label: t("calc.tabs.units") },
  ];

  // La barra de abajo usa los colores animados del Inicio; acá queda fija en este grano
  const progress = useSharedValue(0);
  const palettes = useMemo(() => [p], [p]);

  const massFrom = defaultMassFrom(grain);

  return (
    <GrainColorsProvider progress={progress} palettes={palettes}>
      <View style={[styles.flex, { backgroundColor: p.bg }]}>
        <StatusBar style={isDark(p) ? "light" : "dark"} />
        <SafeAreaView edges={["top"]} style={styles.flex}>
          <View style={[styles.body, { paddingBottom: navSpace(insets.bottom) - 8 }]}>
            <Text style={[styles.title, { color: p.ink }]}>{t("calc.title")}</Text>

            <View style={styles.tabs}>
              <Segmented options={tabs} value={tool} onChange={setTool} palette={p} />
            </View>

            {tool === "sss" ? (
              <SssTool palette={p} />
            ) : tool === "ph" ? (
              <ConverterTool
                key="ph"
                config={testWeightConfig}
                initialFrom="kg_hl"
                initialTo="lb_bu"
                factorLine={() => `1 lb/bushel = ${formatNumber(KG_HL_PER_LB_BU, lang)} kg/hl`}
                palette={p}
              />
            ) : (
              <ConverterTool
                key="unidades"
                config={massConfig}
                initialFrom={massFrom}
                initialTo={massFrom === "t" ? "lb" : "t"}
                factorLine={(from, to) =>
                  `1 ${shortName(t, from)} = ${formatDecimal(massConfig.convert(1, from, to), lang, {
                    max: 6,
                  })} ${shortName(t, to)}`
                }
                palette={p}
              />
            )}
          </View>
        </SafeAreaView>
        <BottomNav current="/calcular" palette={p} grainId={grain} />
      </View>
    </GrainColorsProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 8 },
  title: { fontFamily: fonts.title, fontSize: 34, letterSpacing: -1 },
  tabs: { marginTop: 14, marginBottom: 16 },
});
