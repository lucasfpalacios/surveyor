/**
 * Perfil: foto y nombre (iguales en todos los dispositivos de la persona), idioma,
 * contenido sin conexión, acerca de la app y cerrar sesión.
 * Se abre desde el círculo del Inicio como una hoja que se cierra deslizando hacia abajo.
 */
import Constants from "expo-constants";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Icon } from "@/components/Icon";
import { Avatar } from "@/components/profile/Avatar";
import {
  PhotoActions,
  showNativePhotoActions,
  type PhotoAction,
} from "@/components/profile/PhotoActions";
import { ConfirmDialog } from "@/components/settings/ConfirmDialog";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { Segmented } from "@/components/standard/Segmented";
import { LANGS, setLanguage, useLang, type Lang } from "@/i18n";
import { useAccess } from "@/lib/access";
import { readLastSync } from "@/lib/cached";
import { useCommodities } from "@/lib/commodities";
import { formatDateTime } from "@/lib/format";
import { pickPhoto } from "@/lib/pickPhoto";
import { NAME_MAX } from "@/lib/profileName";
import { useProfile } from "@/lib/profile";
import { fonts, grains } from "@/theme";

const p = grains.maiz;

/** A dónde llegan los comentarios (vacío: la persona elige el destinatario en su correo) */
const FEEDBACK_EMAIL = "palacios.lucasf@gmail.com";

export default function Perfil() {
  const { t, lang } = useLang();
  const { signOut } = useAccess();
  const profile = useProfile();
  // Pide el contenido al servidor: si responde, está al día
  const { status, reload } = useCommodities();
  const [confirming, setConfirming] = useState(false);
  const [photoMenu, setPhotoMenu] = useState(false);
  // Texto mientras se escribe el nombre (null = no se está editando)
  const [draft, setDraft] = useState<string | null>(null);
  // Aviso de permisos de cámara o galería
  const [denied, setDenied] = useState<"camera" | "library" | null>(null);

  // Al cerrar la hoja, el aviso de error no queda para la próxima vez
  const { clearError } = profile;
  useEffect(() => clearError, [clearError]);

  const lastSync = readLastSync();
  const version = Constants.expoConfig?.version ?? "—";
  const hasPhoto = profile.photoUrl !== null;

  async function onPhotoAction(action: PhotoAction) {
    setDenied(null);
    profile.clearError();
    if (action === "remove") {
      await profile.updatePhoto(null);
      return;
    }
    const uri = await pickPhoto(action);
    if (uri === "denied") setDenied(action);
    else if (uri) await profile.updatePhoto(uri);
  }

  function editPhoto() {
    const native = showNativePhotoActions(
      hasPhoto,
      {
        title: t("profile.editPhoto"),
        camera: t("profile.takePhoto"),
        library: t("profile.choosePhoto"),
        remove: t("profile.removePhoto"),
        cancel: t("common.cancel"),
      },
      onPhotoAction,
    );
    if (!native) setPhotoMenu(true);
  }

  // El nombre se guarda al salir del campo, solo si cambió
  function saveName() {
    if (draft === null) return;
    const value = draft;
    setDraft(null);
    if (value.trim() !== profile.name) profile.updateName(value);
  }

  function sendFeedback() {
    const subject = encodeURIComponent(t("profile.feedbackSubject", { version }));
    Linking.openURL(`mailto:${FEEDBACK_EMAIL}?subject=${subject}`).catch(() => {});
  }

  const languages: { value: Lang; label: string }[] = LANGS.map((code) => ({
    value: code,
    label: code.toUpperCase(),
  }));

  const message = denied
    ? t(denied === "camera" ? "profile.cameraDenied" : "profile.libraryDenied")
    : profile.error
      ? t(`profile.${profile.error}`)
      : profile.saving
        ? t("profile.saving")
        : null;

  return (
    <View style={[styles.flex, { backgroundColor: p.bg }]}>
      <SafeAreaView edges={["bottom"]} style={styles.flex}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: p.ink }]}>{t("profile.title")}</Text>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel={t("common.close")}
            hitSlop={8}
            style={({ pressed }) => [styles.close, { backgroundColor: p.soft }, pressed && styles.pressed]}
          >
            <Icon name="close" size={18} color={p.ink} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Foto y nombre */}
          <View style={styles.identity}>
            <Avatar
              size={96}
              photoUrl={profile.photoUrl}
              photoKey={profile.photoKey}
              initials={profile.initials}
              fill={{ backgroundColor: p.soft }}
              text={{ color: p.ink }}
              iconColor={p.ink}
            />
            <Pressable
              onPress={editPhoto}
              accessibilityRole="button"
              style={({ pressed }) => [styles.editPhoto, { backgroundColor: p.soft }, pressed && styles.pressed]}
            >
              <Icon name="camera" size={16} color={p.ink} />
              <Text style={[styles.editPhotoText, { color: p.ink }]}>{t("profile.editPhoto")}</Text>
            </Pressable>
          </View>

          <View style={styles.nameBlock}>
            <View style={[styles.nameCard, { backgroundColor: p.card }]}>
              <Text style={[styles.nameLabel, { color: p.ink }]}>{t("profile.name")}</Text>
              <TextInput
                value={draft ?? profile.name}
                onFocus={() => {
                  profile.clearError();
                  setDraft(profile.name);
                }}
                onChangeText={setDraft}
                onBlur={saveName}
                onSubmitEditing={saveName}
                maxLength={NAME_MAX + 20}
                autoCapitalize="words"
                autoCorrect={false}
                returnKeyType="done"
                accessibilityLabel={t("profile.name")}
                style={[styles.nameInput, { color: p.ink }]}
                selectionColor={p.ink}
              />
            </View>
            <Text style={[styles.muted, { color: p.ink }]}>
              {t("profile.accessLine", { role: t(`common.roles.${profile.role}`) })}
            </Text>
            {message && (
              <Text
                style={[styles.message, { color: p.ink }]}
                accessibilityLiveRegion="polite"
                accessibilityRole={profile.error || denied ? "alert" : undefined}
              >
                {message}
              </Text>
            )}
          </View>

          {/* Idioma: el mismo que cambia el chip del Inicio */}
          <SettingsSection title={t("profile.language")} palette={p}>
            <Segmented options={languages} value={lang} onChange={setLanguage} palette={p} />
          </SettingsSection>

          <SettingsSection title={t("profile.offline")} palette={p}>
            <View style={styles.info}>
              <Text style={[styles.infoMain, { color: p.ink }]}>
                {status === "fresh" ? t("profile.upToDate") : t("profile.cached")}
              </Text>
              <Text style={[styles.infoSub, { color: p.ink }]}>
                {lastSync
                  ? t("profile.lastSync", { date: formatDateTime(lastSync, lang) })
                  : t("profile.neverSynced")}
              </Text>
            </View>
            <Row icon="refresh" label={t("profile.updateNow")} onPress={reload} />
          </SettingsSection>

          <SettingsSection title={t("profile.about")} palette={p}>
            <View style={styles.info}>
              <Text style={[styles.infoMain, { color: p.ink }]}>Surveyor</Text>
              <Text style={[styles.infoSub, { color: p.ink }]}>
                {t("profile.version", { version })}
              </Text>
            </View>
            <Row icon="mail" label={t("profile.feedback")} onPress={sendFeedback} />
          </SettingsSection>

          <Pressable
            onPress={() => setConfirming(true)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.signOut, { backgroundColor: p.ink }, pressed && styles.pressed]}
          >
            <Icon name="logout" size={18} color={p.bg} />
            <Text style={[styles.signOutText, { color: p.bg }]}>{t("profile.signOut")}</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>

      <PhotoActions
        visible={photoMenu}
        hasPhoto={hasPhoto}
        onPick={onPhotoAction}
        onClose={() => setPhotoMenu(false)}
        palette={p}
      />

      <ConfirmDialog
        visible={confirming}
        title={t("profile.signOutTitle")}
        body={t("profile.signOutBody")}
        confirmLabel={t("profile.signOut")}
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

/** Fila tocable dentro de una sección (ej. "Actualizar ahora") */
function Row({
  icon,
  label,
  onPress,
}: {
  icon: "refresh" | "mail";
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: p.soft }]}
    >
      <Icon name={icon} size={18} color={p.ink} />
      <Text style={[styles.rowText, { color: p.ink }]}>{label}</Text>
      <Icon name="forward" size={16} color={p.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 6,
  },
  title: { fontFamily: fonts.title, fontSize: 28, letterSpacing: -0.8 },
  close: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  content: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32, gap: 22 },
  identity: { alignItems: "center", gap: 12 },
  editPhoto: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 36,
    borderRadius: 18,
    paddingHorizontal: 14,
  },
  editPhotoText: { fontFamily: fonts.bodySemi, fontSize: 14 },
  nameBlock: { gap: 8 },
  nameCard: { borderRadius: 24, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 4 },
  nameLabel: { fontFamily: fonts.bodySemi, fontSize: 12, opacity: 0.65 },
  nameInput: { fontFamily: fonts.bodyBold, fontSize: 18, paddingVertical: 8 },
  muted: { fontFamily: fonts.body, fontSize: 14, opacity: 0.7, paddingHorizontal: 4 },
  message: { fontFamily: fonts.bodySemi, fontSize: 14, paddingHorizontal: 4 },
  info: { paddingHorizontal: 16, paddingVertical: 12, gap: 2 },
  infoMain: { fontFamily: fonts.bodyBold, fontSize: 16 },
  infoSub: { fontFamily: fonts.body, fontSize: 14, opacity: 0.75 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    height: 50,
    borderRadius: 18,
    paddingHorizontal: 16,
  },
  rowText: { fontFamily: fonts.bodySemi, fontSize: 15, flex: 1 },
  signOut: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 54,
    borderRadius: 27,
  },
  signOutText: { fontFamily: fonts.bodyBold, fontSize: 16 },
  pressed: { opacity: 0.7 },
});
