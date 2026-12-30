/**
 * Ventana para confirmar una acción (ej. cerrar sesión), con "Cancelar" y el botón de la acción.
 */
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { useLang } from "@/i18n";
import { fonts, type GrainPalette } from "@/theme";

type Props = {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  palette: GrainPalette;
};

export function ConfirmDialog({
  visible,
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
  palette: p,
}: Props) {
  const { t } = useLang();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={[styles.box, { backgroundColor: p.bg }]} accessibilityViewIsModal>
          <Text style={[styles.title, { color: p.ink }]}>{title}</Text>
          <Text style={[styles.body, { color: p.ink }]}>{body}</Text>
          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: p.soft },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.buttonText, { color: p.ink }]}>{t("common.cancel")}</Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: p.ink },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.buttonText, { color: p.bg }]}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  box: { width: "100%", maxWidth: 360, borderRadius: 28, padding: 22 },
  title: { fontFamily: fonts.titleSemi, fontSize: 20 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, marginTop: 8, opacity: 0.85 },
  actions: { flexDirection: "row", gap: 10, marginTop: 22 },
  button: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { fontFamily: fonts.bodyBold, fontSize: 15 },
  pressed: { opacity: 0.75 },
});
