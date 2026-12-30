/**
 * Contratos: la lista. Cada fila abre el resumen del contrato.
 * Pantalla en los colores del girasol (la oscura).
 */
import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { ContractRow } from "@/components/contracts/ContractRow";
import { StateView } from "@/components/contracts/StateView";
import { BottomNav, navSpace } from "@/components/home/BottomNav";
import { FixedGrainColors } from "@/components/home/GrainColors";
import { useContracts } from "@/lib/contracts";
import { fonts, grains, isDark } from "@/theme";

const p = grains.girasol;

export default function Contratos() {
  const { data, status, reload } = useContracts();
  const insets = useSafeAreaInsets();

  return (
    <FixedGrainColors palette={p}>
      <View style={[styles.flex, { backgroundColor: p.bg }]}>
        <StatusBar style={isDark(p) ? "light" : "dark"} />
        <SafeAreaView edges={["top"]} style={styles.flex}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: p.ink }]}>Contratos</Text>
            <Text style={[styles.subtitle, { color: p.ink }]}>
              La parte de cada contrato que usa el perito
            </Text>
            {status === "cached" && (
              <Text style={[styles.offline, { color: p.ink }]}>
                ● Sin conexión: mostrando lo guardado
              </Text>
            )}
          </View>

          {!data ? (
            <StateView
              palette={p}
              message={
                status === "error"
                  ? "Sin conexión. La primera vez necesitás señal para descargar los contratos."
                  : undefined
              }
              onRetry={reload}
            />
          ) : data.length === 0 ? (
            <StateView palette={p} message="Todavía no hay contratos publicados." />
          ) : (
            <ScrollView
              contentContainerStyle={[styles.list, { paddingBottom: navSpace(insets.bottom) }]}
              showsVerticalScrollIndicator={false}
            >
              {data.map((c) => (
                <ContractRow key={c.id} contract={c} palette={p} />
              ))}
              <Text style={[styles.note, { color: p.ink }]}>
                Tocá un contrato para ver su resumen y abrir el documento oficial.
              </Text>
            </ScrollView>
          )}
        </SafeAreaView>
        <BottomNav current="/contratos" palette={p} />
      </View>
    </FixedGrainColors>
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
