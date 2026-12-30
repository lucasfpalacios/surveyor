/**
 * Pantalla de ingreso: el perito escribe el código que le mandó el administrador.
 * Diseño: "el color del grano", en los tonos del maíz.
 */
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CODE_LENGTH, CodeInput, formatCode } from "@/components/CodeInput";
import { LANG_NAMES, LANGS, setLanguage, useLang } from "@/i18n";
import { useAccess, type RedeemError } from "@/lib/access";
import { fonts, grains } from "@/theme";

const g = grains.maiz;

export default function Ingreso() {
  const { redeem, status } = useAccess();
  const { t, lang } = useLang();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<RedeemError | null>(null);

  const complete = code.length === CODE_LENGTH;

  async function submit() {
    if (!complete || busy) return;
    setBusy(true);
    setError(null);
    const problem = await redeem(formatCode(code));
    setBusy(false);
    if (problem) setError(problem);
    // Si salió bien, la app pasa sola a la pantalla principal.
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.center}>
          <View style={styles.logo}>
            <View style={styles.grain}>
              <View style={styles.grainLine} />
            </View>
          </View>

          <Text style={styles.title}>Surveyor</Text>
          <Text style={styles.lead}>{t("login.lead")}</Text>

          {status === "revoked" && (
            <Text style={styles.notice}>{t("login.revoked")}</Text>
          )}

          <CodeInput value={code} onChange={setCode} onSubmit={submit} palette={g} />

          {error && <Text style={styles.error}>{t(`login.errors.${error}`)}</Text>}

          <Pressable
            onPress={submit}
            disabled={!complete || busy}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.cta,
              (!complete || busy) && styles.ctaDisabled,
              pressed && styles.ctaPressed,
            ]}
          >
            {busy ? (
              <ActivityIndicator color={g.bg} />
            ) : (
              <Text style={styles.ctaText}>{t("login.submit")}</Text>
            )}
          </Pressable>

          {/* Idioma: cambia toda la app en el momento */}
          <View style={styles.langs}>
            {LANGS.map((code) => {
              const selected = code === lang;
              return (
                <Pressable
                  key={code}
                  onPress={() => setLanguage(code)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={({ pressed }) => [
                    styles.lang,
                    selected && styles.langSelected,
                    pressed && styles.ctaPressed,
                  ]}
                >
                  <Text style={[styles.langText, selected && styles.langTextSelected]}>
                    {LANG_NAMES[code]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Text style={styles.foot}>{t("login.foot")}</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: g.bg },
  flex: { flex: 1, paddingHorizontal: 24 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  logo: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: g.ink,
    alignItems: "center",
    justifyContent: "center",
    // El anillo del diseño alrededor del logo
    outlineColor: g.soft,
    outlineWidth: 14,
    outlineStyle: "solid",
    marginBottom: 34,
  },
  grain: {
    width: 24,
    height: 36,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: g.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  grainLine: { width: 3, height: 20, borderRadius: 2, backgroundColor: g.bg },
  title: {
    fontFamily: fonts.title,
    fontSize: 40,
    letterSpacing: -1.2,
    color: g.ink,
  },
  lead: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: g.ink,
    textAlign: "center",
    marginTop: 10,
    opacity: 0.85,
  },
  notice: {
    fontFamily: fonts.bodySemi,
    fontSize: 14,
    color: g.ink,
    textAlign: "center",
    marginTop: 16,
    padding: 12,
    borderRadius: 14,
    backgroundColor: g.card,
    overflow: "hidden",
  },
  error: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: g.ink,
    textAlign: "center",
    marginTop: 14,
  },
  cta: {
    marginTop: 24,
    alignSelf: "stretch",
    height: 58,
    borderRadius: 29,
    backgroundColor: g.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaDisabled: { opacity: 0.45 },
  ctaPressed: { opacity: 0.85 },
  ctaText: { fontFamily: fonts.bodyBold, fontSize: 17, color: g.bg },
  langs: { flexDirection: "row", gap: 8, marginTop: 18 },
  lang: {
    height: 38,
    borderRadius: 19,
    paddingHorizontal: 14,
    justifyContent: "center",
    backgroundColor: g.soft,
  },
  langSelected: { backgroundColor: g.ink },
  langText: { fontFamily: fonts.bodySemi, fontSize: 14, color: g.ink },
  langTextSelected: { color: g.bg },
  foot: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: g.ink,
    opacity: 0.7,
    textAlign: "center",
    paddingBottom: 12,
  },
});
