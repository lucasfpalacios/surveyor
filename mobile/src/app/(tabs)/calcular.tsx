/**
 * Calcular: tal cual a sustancia seca, peso hectolítrico y unidades de peso.
 * Se abre con /calcular?tool=sss|ph|unidades&grain=soja (el grano elige los colores).
 * Es una pestaña y queda abierta: si llega otro grano o herramienta, empieza de nuevo.
 */
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { ConverterTool } from "@/components/calc/ConverterTool";
import { SssTool } from "@/components/calc/SssTool";
import {
  defaultMassFrom,
  massConfig,
  shortName,
  testWeightConfig,
} from "@/components/calc/units";
import { ScreenStatusBar } from "@/components/ScreenStatusBar";
import { useBarPalette } from "@/components/home/BarColors";
import { navSpace } from "@/components/home/BottomNav";
import { Segmented } from "@/components/standard/Segmented";
import { isCalcTool, type CalcTool } from "@/lib/calc/tools";
import { useLang } from "@/i18n";
import { KG_HL_PER_LB_BU } from "@/lib/calc/testWeight";
import { formatDecimal, formatNumber } from "@/lib/format";
import { fonts, grains, type GrainId } from "@/theme";

export default function Calcular() {
  const params = useLocalSearchParams<{ tool?: string; grain?: string }>();
  const grain = params.grain && params.grain in grains ? params.grain : "soja";
  const initialTool: CalcTool = isCalcTool(params.tool) ? params.tool : "sss";
  return <Calculator key={`${grain}-${initialTool}`} grain={grain} initialTool={initialTool} />;
}

function Calculator({ grain, initialTool }: { grain: string; initialTool: CalcTool }) {
  const p = grains[grain as GrainId];
  const [tool, setTool] = useState<CalcTool>(initialTool);
  const insets = useSafeAreaInsets();
  const { t, lang } = useLang();

  const tabs: { value: CalcTool; label: string }[] = [
    { value: "sss", label: t("calc.tabs.sss") },
    { value: "ph", label: t("calc.tabs.ph") },
    { value: "unidades", label: t("calc.tabs.units") },
  ];

  // La barra de abajo toma los colores de este grano
  useBarPalette(p);

  const massFrom = defaultMassFrom(grain);

  return (
    <View style={[styles.flex, { backgroundColor: p.bg }]}>
      <ScreenStatusBar palette={p} />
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
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 8 },
  title: { fontFamily: fonts.title, fontSize: 34, letterSpacing: -1 },
  tabs: { marginTop: 14, marginBottom: 16 },
});
