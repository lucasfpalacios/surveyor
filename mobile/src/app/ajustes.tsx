/**
 * Ajustes: idioma, estado del contenido sin conexión, quién ingresó,
 * cerrar sesión y versión de la app. Se abre desde el chip de idioma del Inicio.
 */
import Constants from "expo-constants";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Icon } from "@/components/Icon";
import { ConfirmDialog } from "@/components/settings/ConfirmDialog";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { TopBar } from "@/components/standard/TopBar";
import { LANG_NAMES, LANGS, setLanguage, useLang } from "@/i18n";
import { useAccess } from "@/lib/access";
import { readLastSync } from "@/lib/cached";
import { useCommodities } from "@/lib/commodities";
import { formatDateTime } from "@/lib/format";
import { fonts, grains, isDark } from "@/theme";

const p = grains.maiz;

export default function Ajustes() {
  const { t, lang } = useLang();
  const { person, signOut } = useAccess();
  // Pide el contenido al servidor: si responde, está al día
  const { status } = useCommodities();
  const [confirming, setConfirming] = useState(false);

  const lastSync = readLastSync();
  const version = Constants.expoConfig?.version ?? "—";

  return (
    <View style={[styles.flex, { backgroundColor: p.bg }]}>
      <StatusBar style={isDark(p) ? "light" : "dark"} />
      <SafeAreaView edges={["top", "bottom"]} style={styles.flex}>
        <View style={styles.bar}>
          <TopBar palette={p} title={t("settings.title")} />
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Idioma: cambia toda la app en el momento */}
          <SettingsSection title={t("settings.language")} palette={p}>
            {LANGS.map((code) => {
              const selected = code === lang;
              return (
                <Pressable
                  key={code}
                  onPress={() => setLanguage(code)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  style={({ pressed }) => [
                    styles.option,
                    selected && { backgroundColor: p.soft },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.optionText, { color: p.ink }]}>{LANG_NAMES[code]}</Text>
                  {selected && <Icon name="check" size={20} color={p.ink} />}
                </Pressable>
              );
            })}
          </SettingsSection>

          <SettingsSection title={t("settings.offline")} palette={p}>
            <View style={styles.info}>
              <Text style={[styles.infoMain, { color: p.ink }]}>
                {status === "fresh" ? t("settings.upToDate") : t("settings.cached")}
              </Text>
              <Text style={[styles.infoSub, { color: p.ink }]}>
                {lastSync
                  ? t("settings.lastSync", { date: formatDateTime(lastSync, lang) })
                  : t("settings.neverSynced")}
              </Text>
            </View>
          </SettingsSection>

          <SettingsSection title={t("settings.access")} palette={p}>
            <View style={styles.info}>
              <Text style={[styles.infoMain, { color: p.ink }]}>{person?.fullName ?? "—"}</Text>
              <Text style={[styles.infoSub, { color: p.ink }]}>
                {person?.role === "admin" ? t("common.roles.admin") : t("common.roles.inspector")}
              </Text>
            </View>
          </SettingsSection>

          <Pressable
            onPress={() => setConfirming(true)}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.signOut,
              { backgroundColor: p.ink },
              pressed && styles.pressed,
            ]}
          >
            <Icon name="logout" size={18} color={p.bg} />
            <Text style={[styles.signOutText, { color: p.bg }]}>{t("settings.signOut")}</Text>
          </Pressable>

          <Text style={[styles.version, { color: p.ink }]}>
            {t("settings.version", { version })}
          </Text>
        </ScrollView>
      </SafeAreaView>

      <ConfirmDialog
        visible={confirming}
        title={t("settings.signOutTitle")}
        body={t("settings.signOutBody")}
        confirmLabel={t("settings.signOut")}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          // Al cerrar sesión, la app vuelve sola a la pantalla de ingreso
          signOut();
        }}
        palette={p}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bar: { paddingHorizontal: 20, paddingTop: 8 },
  content: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 32, gap: 22 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 52,
    borderRadius: 20,
    paddingHorizontal: 16,
  },
  optionText: { fontFamily: fonts.bodySemi, fontSize: 16 },
  pressed: { opacity: 0.7 },
  info: { paddingHorizontal: 16, paddingVertical: 12, gap: 2 },
  infoMain: { fontFamily: fonts.bodyBold, fontSize: 16 },
  infoSub: { fontFamily: fonts.body, fontSize: 14, opacity: 0.75 },
  signOut: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 54,
    borderRadius: 27,
  },
  signOutText: { fontFamily: fonts.bodyBold, fontSize: 16 },
  version: { fontFamily: fonts.body, fontSize: 13, textAlign: "center", opacity: 0.6 },
});
