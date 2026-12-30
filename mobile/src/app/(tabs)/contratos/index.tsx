/**
 * Contratos: la lista. Cada fila abre el resumen del contrato.
 * Pantalla en los colores del girasol (la oscura).
 */
import { useScrollToTop } from "expo-router";
import { useRef } from "react";
import { ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { ContractRow } from "@/components/contracts/ContractRow";
import { StateView } from "@/components/contracts/StateView";
import { ScreenStatusBar } from "@/components/ScreenStatusBar";
import { useBarPalette } from "@/components/home/BarColors";
import { navSpace } from "@/components/home/BottomNav";
import { useLang } from "@/i18n";
import { useContracts } from "@/lib/contracts";
import { fonts, grains } from "@/theme";

const p = grains.girasol;

export default function Contratos() {
  const { data, status, reload } = useContracts();
  const insets = useSafeAreaInsets();
  const { t } = useLang();
  // Tocar "Contratos" en la barra estando acá sube al principio
  const scrollRef = useRef<ScrollViewInstance>(null);
  useScrollToTop(scrollRef);
  useBarPalette(p);

  return (
    <View style={[styles.flex, { backgroundColor: p.bg }]}>
      <ScreenStatusBar palette={p} />
      <SafeAreaView edges={["top"]} style={styles.flex}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: p.ink }]}>{t("contracts.title")}</Text>
          <Text style={[styles.subtitle, { color: p.ink }]}>{t("contracts.subtitle")}</Text>
          {status === "cached" && (
            <Text style={[styles.offline, { color: p.ink }]}>{t("common.cachedLine")}</Text>
          )}
        </View>

        {!data ? (
          <StateView
            palette={p}
            message={status === "error" ? t("contracts.offlineFirstList") : undefined}
            onRetry={reload}
          />
        ) : data.length === 0 ? (
          <StateView palette={p} message={t("contracts.empty")} />
        ) : (
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={[styles.list, { paddingBottom: navSpace(insets.bottom) }]}
            showsVerticalScrollIndicator={false}
          >
            {data.map((c) => (
              <ContractRow key={c.id} contract={c} palette={p} />
            ))}
            <Text style={[styles.note, { color: p.ink }]}>{t("contracts.hint")}</Text>
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 18 },
  title: { fontFamily: fonts.title, fontSize: 34, letterSpacing: -1 },
  subtitle: { fontFamily: fonts.bodyMedium, fontSize: 15, marginTop: 4, opacity: 0.75 },
  offline: { fontFamily: fonts.bodyMedium, fontSize: 13, marginTop: 8, opacity: 0.75 },
  list: { paddingHorizontal: 20, gap: 10 },
  note: { fontFamily: fonts.body, fontSize: 13, textAlign: "center", marginTop: 12, opacity: 0.7 },
});
