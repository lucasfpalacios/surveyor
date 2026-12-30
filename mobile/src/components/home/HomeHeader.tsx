/**
 * Encabezado del Inicio: logo, "Surveyor", búsqueda, el chip de idioma y el perfil.
 * - El chip muestra el idioma actual (ES / EN / PT); al tocarlo pasa al siguiente.
 * - El círculo de la derecha (foto o iniciales) abre el perfil.
 */
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { Icon } from "@/components/Icon";
import { Avatar } from "@/components/profile/Avatar";
import { LANG_NAMES, LANGS, setLanguage, useLang } from "@/i18n";
import { useProfile } from "@/lib/profile";
import { fonts, type GrainPalette } from "@/theme";

import { useGrainColor } from "./GrainColors";

type Props = {
  /** Colores del grano que se está viendo (para los íconos) */
  palette: GrainPalette;
  status: "fresh" | "cached";
};

export function HomeHeader({ palette, status }: Props) {
  const { t, lang } = useLang();

  const ink = useGrainColor("ink");
  const inkBg = useGrainColor("ink", "backgroundColor");
  const bgBorder = useGrainColor("bg", "borderColor");
  const bgFill = useGrainColor("bg", "backgroundColor");
  const softBg = useGrainColor("soft", "backgroundColor");
  const profile = useProfile();

  // ES → EN → PT → ES
  function nextLanguage() {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    setLanguage(LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length]);
  }

  return (
    <View>
      <View style={styles.row}>
        {/* Logo: un grano dibujado dentro de un círculo */}
        <Animated.View style={[styles.logo, inkBg]}>
          <Animated.View style={[styles.grain, bgBorder]}>
            <Animated.View style={[styles.grainLine, bgFill]} />
          </Animated.View>
        </Animated.View>
        <Animated.Text style={[styles.title, ink]}>Surveyor</Animated.Text>

        <View style={styles.actions}>
          {/* Búsqueda: todavía sin función */}
          <Animated.View style={[styles.round, softBg]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("common.search")}
              style={styles.fill}
            >
              <Icon name="search" size={20} color={palette.ink} />
            </Pressable>
          </Animated.View>

          <Animated.View style={[styles.chip, softBg]}>
            <Pressable
              onPress={nextLanguage}
              accessibilityRole="button"
              accessibilityLabel={t("home.languageChip", { language: LANG_NAMES[lang] })}
              style={styles.fill}
            >
              {/* La sigla nueva aparece mientras la anterior se desvanece */}
              <Animated.Text
                key={lang}
                entering={FadeIn.duration(150)}
                exiting={FadeOut.duration(150)}
                style={[styles.chipText, ink]}
              >
                {lang.toUpperCase()}
              </Animated.Text>
            </Pressable>
          </Animated.View>

          <Pressable
            onPress={() => router.push("/perfil")}
            accessibilityRole="button"
            accessibilityLabel={t("home.openProfile")}
            hitSlop={6}
          >
            <Avatar
              size={36}
              photoUrl={profile.photoUrl}
              photoKey={profile.photoKey}
              initials={profile.initials}
              fill={softBg}
              text={ink}
              iconColor={palette.ink}
            />
          </Pressable>
        </View>
      </View>

      <Animated.Text style={[styles.status, ink]}>
        {status === "fresh" ? t("common.upToDateLine") : t("common.cachedLine")}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  grain: {
    width: 12,
    height: 18,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  grainLine: { width: 2, height: 10, borderRadius: 1 },
  title: { fontFamily: fonts.title, fontSize: 22, letterSpacing: -0.6, flex: 1 },
  actions: { flexDirection: "row", alignItems: "center", gap: 8 },
  round: { width: 42, height: 42, borderRadius: 21, overflow: "hidden" },
  chip: { height: 42, width: 52, borderRadius: 21, overflow: "hidden" },
  fill: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 12 },
  // Encimadas durante el cambio de idioma, por eso van centradas en posición absoluta
  chipText: {
    position: "absolute",
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    letterSpacing: 0.5,
  },
  status: { fontFamily: fonts.bodyMedium, fontSize: 13, marginTop: 12, opacity: 0.75 },
});
