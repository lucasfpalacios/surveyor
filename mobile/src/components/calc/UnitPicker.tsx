/**
 * Hoja que sube desde abajo para elegir una unidad (ej. kg, lb, bushel de soja).
 */
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/Icon";
import { useLang } from "@/i18n";
import { fonts, type GrainPalette } from "@/theme";

import { fullName, shortName, type UnitKey } from "./units";

type Props<U extends UnitKey> = {
  visible: boolean;
  title: string;
  options: U[];
  selected: U;
  onPick: (unit: U) => void;
  onClose: () => void;
  palette: GrainPalette;
};

export function UnitPicker<U extends UnitKey>({
  visible,
  title,
  options,
  selected,
  onPick,
  onClose,
  palette: p,
}: Props<U>) {
  const insets = useSafeAreaInsets();
  const { t } = useLang();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t("common.close")} />
      <View style={[styles.sheet, { backgroundColor: p.bg, paddingBottom: insets.bottom + 16 }]}>
        <View style={[styles.handle, { backgroundColor: p.line }]} />
        <Text style={[styles.title, { color: p.ink }]}>{title}</Text>
        <ScrollView style={styles.list}>
          {options.map((unit) => {
            const isSelected = unit === selected;
            return (
              <Pressable
                key={unit}
                onPress={() => {
                  onPick(unit);
                  onClose();
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                style={({ pressed }) => [
                  styles.option,
                  { backgroundColor: isSelected ? p.card : "transparent" },
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.flex}>
                  <Text style={[styles.name, { color: p.ink }]}>{fullName(t, unit)}</Text>
                  <Text style={[styles.short, { color: p.ink }]}>{shortName(t, unit)}</Text>
                </View>
                {isSelected && <Icon name="check" size={20} color={p.ink} />}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.3)" },
  sheet: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 16,
    paddingTop: 10,
    maxHeight: "75%",
  },
  handle: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, marginBottom: 14 },
  title: { fontFamily: fonts.titleSemi, fontSize: 18, marginBottom: 10, paddingHorizontal: 8 },
  list: { flexGrow: 0 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
  },
  flex: { flex: 1 },
  name: { fontFamily: fonts.bodySemi, fontSize: 16 },
  short: { fontFamily: fonts.body, fontSize: 13, opacity: 0.7, marginTop: 2 },
  pressed: { opacity: 0.6 },
});
