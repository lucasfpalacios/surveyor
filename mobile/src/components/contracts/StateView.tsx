/**
 * Mensaje a pantalla completa: cargando, sin señal (con "Reintentar") o sin contenido.
 */
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { useLang } from "@/i18n";
import { fonts, type GrainPalette } from "@/theme";

type Props = {
  palette: GrainPalette;
  /** Sin mensaje: se muestra la ruedita de carga */
  message?: string;
  onRetry?: () => void;
};

export function StateView({ palette: p, message, onRetry }: Props) {
  const { t } = useLang();
  return (
    <View style={styles.center}>
      {message ? (
        <>
          <Text style={[styles.message, { color: p.ink }]}>{message}</Text>
          {onRetry && (
            <Pressable
              onPress={onRetry}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.retry,
                { backgroundColor: p.ink },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.retryText, { color: p.bg }]}>{t("common.retry")}</Text>
            </Pressable>
          )}
        </>
      ) : (
        <ActivityIndicator color={p.ink} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 },
  message: { fontFamily: fonts.bodyMedium, fontSize: 16, lineHeight: 23, textAlign: "center" },
  retry: {
    marginTop: 20,
    height: 50,
    borderRadius: 25,
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  retryText: { fontFamily: fonts.bodyBold, fontSize: 16 },
  pressed: { opacity: 0.8 },
});
