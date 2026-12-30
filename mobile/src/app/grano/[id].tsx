/**
 * Normativa de un grano: sus grados (o base y tolerancias) y sus rubros con fotos.
 * Se abre desde los accesos del Inicio: /grano/maiz?tab=norma o ?tab=rubros
 */
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BasesTab } from "@/components/standard/BasesTab";
import { FactorsTab } from "@/components/standard/FactorsTab";
import { GradesTab } from "@/components/standard/GradesTab";
import { Segmented } from "@/components/standard/Segmented";
import { TopBar } from "@/components/standard/TopBar";
import { localized, useLang } from "@/i18n";
import { paletteFor } from "@/lib/commodities";
import { useStandard } from "@/lib/standard";
import { fonts, grains, isDark, type GrainId, type GrainPalette } from "@/theme";

type Tab = "norma" | "rubros";

export default function GrainStandard() {
  const params = useLocalSearchParams<{ id: string; tab?: string }>();
  const id = String(params.id);
  const [tab, setTab] = useState<Tab>(params.tab === "rubros" ? "rubros" : "norma");
  const { data, status, reload } = useStandard(id);
  const { t, lang } = useLang();

  // Colores del grano; mientras carga, los del tema (o los del maíz si no está)
  const p: GrainPalette = data
    ? paletteFor({ id, colorBg: data.colorBg, colorInk: data.colorInk })
    : (grains[id as GrainId] ?? grains.maiz);

  return (
    <View style={[styles.flex, { backgroundColor: p.bg }]}>
      <StatusBar style={isDark(p) ? "light" : "dark"} />
      <SafeAreaView edges={["top"]} style={styles.flex}>
        <View style={styles.bar}>
          <TopBar palette={p} />
        </View>

        {!data ? (
          <View style={[styles.flex, styles.center]}>
            {status === "fresh" ? (
              // El servidor respondió, pero ese grano no existe
              <Text style={[styles.message, { color: p.ink }]}>{t("standard.noStandard")}</Text>
            ) : status === "error" ? (
              <>
                <Text style={[styles.message, { color: p.ink }]}>{t("standard.offlineFirst")}</Text>
                <Pressable
                  onPress={reload}
                  accessibilityRole="button"
                  style={[styles.retry, { backgroundColor: p.ink }]}
                >
                  <Text style={[styles.retryText, { color: p.bg }]}>{t("common.retry")}</Text>
                </Pressable>
              </>
            ) : (
              <ActivityIndicator color={p.ink} />
            )}
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <Text
              style={[styles.name, { color: p.ink }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.6}
            >
              {localized(data, "name", lang)}
            </Text>
            {data.standard && (
              <Text style={[styles.source, { color: p.ink }]}>
                {[data.standard.code, data.standard.resolution].filter(Boolean).join(" · ")}
              </Text>
            )}
            {status === "cached" && (
              <Text style={[styles.offline, { color: p.ink }]}>{t("common.cachedLine")}</Text>
            )}

            <View style={styles.tabs}>
              <Segmented
                options={[
                  {
                    value: "norma",
                    label:
                      data.standard?.kind === "base_tolerance"
                        ? t("standard.tabs.bases")
                        : t("standard.tabs.grades"),
                  },
                  { value: "rubros", label: t("standard.tabs.factors") },
                ]}
                value={tab}
                onChange={setTab}
                palette={p}
              />
            </View>

            {tab === "rubros" ? (
              <FactorsTab factors={data.factors} palette={p} />
            ) : !data.standard ? (
              <Text style={[styles.message, { color: p.ink }]}>{t("standard.noStandard")}</Text>
            ) : data.standard.kind === "base_tolerance" ? (
              <BasesTab
                limits={data.standard.limits}
                note={localized(data.standard, "note", lang)}
                palette={p}
              />
            ) : (
              <GradesTab
                limits={data.standard.limits}
                note={localized(data.standard, "note", lang)}
                palette={p}
              />
            )}
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: "center", justifyContent: "center", paddingHorizontal: 32 },
  bar: { paddingHorizontal: 20, paddingTop: 8 },
  content: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 40 },
  name: { fontFamily: fonts.title, fontSize: 44, letterSpacing: -1.5 },
  source: { fontFamily: fonts.bodyMedium, fontSize: 14, marginTop: 4, opacity: 0.75 },
  offline: { fontFamily: fonts.bodyMedium, fontSize: 13, marginTop: 8, opacity: 0.75 },
  tabs: { marginTop: 20, marginBottom: 16 },
  message: { fontFamily: fonts.bodyMedium, fontSize: 16, lineHeight: 23, textAlign: "center" },
  retry: {
    marginTop: 20,
    height: 50,
    borderRadius: 25,
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  retryText: { fontFamily: fonts.bodyBold, fontSize: 16 },
});
