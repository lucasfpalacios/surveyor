/**
 * Contrato: resumen, valores, enlace al documento oficial y,
 * si corresponde, la calculadora de muestreo.
 * Pantalla en los colores del grano del contrato (trigo si no tiene grano).
 */
import { useLocalSearchParams, useScrollToTop } from "expo-router";
import { useRef } from "react";
import { ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { OfficialLink } from "@/components/contracts/OfficialLink";
import { SamplingCalculator } from "@/components/contracts/SamplingCalculator";
import { StateView } from "@/components/contracts/StateView";
import { TermsCard } from "@/components/contracts/TermsCard";
import { ScreenStatusBar } from "@/components/ScreenStatusBar";
import { useBarPalette } from "@/components/home/BarColors";
import { navSpace } from "@/components/home/BottomNav";
import { TopBar } from "@/components/standard/TopBar";
import { localized, useLang } from "@/i18n";
import { contractPalette, useContract } from "@/lib/contracts";
import { fonts, grains } from "@/theme";

export default function Contrato() {
  const params = useLocalSearchParams<{ id: string }>();
  const { data, status, reload } = useContract(Number(params.id));
  const insets = useSafeAreaInsets();
  const { t, lang } = useLang();

  const p = data ? contractPalette(data) : grains.trigo;
  // La barra de abajo toma los colores del contrato
  useBarPalette(p);
  const scrollRef = useRef<ScrollViewInstance>(null);
  useScrollToTop(scrollRef);

  return (
    <View style={[styles.flex, { backgroundColor: p.bg }]}>
      <ScreenStatusBar palette={p} />
      <SafeAreaView edges={["top"]} style={styles.flex}>
        <View style={styles.bar}>
          <TopBar palette={p} title={t("contracts.title")} />
        </View>

        {!data ? (
          <StateView
            palette={p}
            message={
              status === "error"
                ? t("contracts.offlineFirstDetail")
                : status === "fresh"
                  ? t("contracts.notAvailable")
                  : undefined
            }
            onRetry={status === "error" ? reload : undefined}
          />
        ) : (
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={[styles.content, { paddingBottom: navSpace(insets.bottom) }]}
            showsVerticalScrollIndicator={false}
          >
            <View>
              <Text
                style={[styles.code, { color: p.ink }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
              >
                {data.code}
              </Text>
              {!data.published && (
                <Text style={[styles.meta, { color: p.ink }]}>{t("contracts.draftNote")}</Text>
              )}
              {status === "cached" && (
                <Text style={[styles.meta, { color: p.ink }]}>{t("common.cachedLine")}</Text>
              )}
              {localized(data, "summary", lang) ? (
                <Text style={[styles.summary, { color: p.ink }]}>
                  {localized(data, "summary", lang)}
                </Text>
              ) : null}
            </View>

            <TermsCard
              title={localized(data, "section", lang)}
              terms={data.terms}
              palette={p}
            />

            {data.officialUrl && <OfficialLink url={data.officialUrl} palette={p} />}

            {data.hasSamplingCalculator && <SamplingCalculator palette={p} />}
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bar: { paddingHorizontal: 20, paddingTop: 8 },
  content: { paddingHorizontal: 20, paddingTop: 18, gap: 18 },
  code: { fontFamily: fonts.title, fontSize: 44, letterSpacing: -1.5 },
  meta: { fontFamily: fonts.bodyMedium, fontSize: 13, marginTop: 6, opacity: 0.75 },
  summary: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, marginTop: 10, opacity: 0.9 },
});
