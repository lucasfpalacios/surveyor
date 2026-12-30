/**
 * Menú de "Editar foto": sacar foto, elegir de la galería o quitarla.
 * En iPhone se usa el menú del sistema; en Android y web, esta hoja que sube desde abajo.
 */
import { ActionSheetIOS, Modal, Platform, Pressable, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, type IconName } from "@/components/Icon";
import { useLang } from "@/i18n";
import { fonts, type GrainPalette } from "@/theme";

export type PhotoAction = "camera" | "library" | "remove";

/** En iPhone abre el menú del sistema y devuelve true; en el resto devuelve false */
export function showNativePhotoActions(
  hasPhoto: boolean,
  labels: { camera: string; library: string; remove: string; cancel: string; title: string },
  onPick: (action: PhotoAction) => void,
) {
  if (Platform.OS !== "ios") return false;
  const actions: PhotoAction[] = hasPhoto ? ["camera", "library", "remove"] : ["camera", "library"];
  const options = [...actions.map((a) => labels[a]), labels.cancel];
  ActionSheetIOS.showActionSheetWithOptions(
    {
      title: labels.title,
      options,
      cancelButtonIndex: options.length - 1,
      destructiveButtonIndex: hasPhoto ? 2 : undefined,
    },
    (index) => {
      const action = actions[index];
      if (action) onPick(action);
    },
  );
  return true;
}

type Props = {
  visible: boolean;
  hasPhoto: boolean;
  onPick: (action: PhotoAction) => void;
  onClose: () => void;
  palette: GrainPalette;
};

export function PhotoActions({ visible, hasPhoto, onPick, onClose, palette: p }: Props) {
  const { t } = useLang();
  const insets = useSafeAreaInsets();

  const rows: { action: PhotoAction; icon: IconName; label: string }[] = [
    { action: "camera", icon: "camera", label: t("profile.takePhoto") },
    { action: "library", icon: "photos", label: t("profile.choosePhoto") },
    ...(hasPhoto
      ? [{ action: "remove" as const, icon: "trash" as const, label: t("profile.removePhoto") }]
      : []),
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t("common.close")}>
        <Pressable
          style={[styles.sheet, { backgroundColor: p.bg, paddingBottom: insets.bottom + 16 }]}
          accessibilityViewIsModal
        >
          <Text style={[styles.title, { color: p.ink }]}>{t("profile.editPhoto")}</Text>
          {rows.map((row) => (
            <Pressable
              key={row.action}
              onPress={() => {
                onClose();
                onPick(row.action);
              }}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.row,
                { backgroundColor: p.card },
                pressed && styles.pressed,
              ]}
            >
              <Icon name={row.icon} size={20} color={p.ink} />
              <Text style={[styles.rowText, { color: p.ink }]}>{row.label}</Text>
            </Pressable>
          ))}
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cancel, { backgroundColor: p.ink }, pressed && styles.pressed]}
          >
            <Text style={[styles.cancelText, { color: p.bg }]}>{t("common.cancel")}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-end" },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 16,
    paddingTop: 20,
    gap: 8,
  },
  title: { fontFamily: fonts.titleSemi, fontSize: 18, marginBottom: 6, paddingHorizontal: 4 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    height: 54,
    borderRadius: 20,
    paddingHorizontal: 16,
  },
  rowText: { fontFamily: fonts.bodySemi, fontSize: 16 },
  cancel: {
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  cancelText: { fontFamily: fonts.bodyBold, fontSize: 16 },
  pressed: { opacity: 0.7 },
});
