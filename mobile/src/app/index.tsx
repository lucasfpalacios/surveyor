/**
 * Pantalla provisoria después de ingresar (paso 11b).
 * Muestra quién ingresó y la versión del contenido. Se reemplaza por el Inicio en el paso 11c.
 */
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAccess } from "@/lib/access";
import { supabase } from "@/lib/supabase";
import { fonts, grains } from "@/theme";

const g = grains.maiz;

export default function Index() {
  const { person, signOut } = useAccess();
  const [version, setVersion] = useState<string>("…");
  const [commodities, setCommodities] = useState<string>("…");

  useEffect(() => {
    supabase
      .from("content_version")
      .select("version")
      .single()
      .then(({ data, error }) => setVersion(error ? "sin señal" : String(data.version)));
    supabase
      .from("commodities")
      .select("name_es")
      .order("sort_order")
      .then(({ data, error }) =>
        setCommodities(error ? "sin señal" : data.map((c) => c.name_es).join(" · ")),
      );
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.body}>
        <Text style={styles.hello}>Hola, {person?.fullName}</Text>
        <Text style={styles.sub}>
          Ingresaste como {person?.role === "admin" ? "administrador" : "perito"}.
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>Versión del contenido</Text>
          <Text style={styles.value}>{version}</Text>
          <Text style={[styles.label, { marginTop: 12 }]}>Mercaderías</Text>
          <Text style={styles.list}>{commodities}</Text>
        </View>

        <Pressable onPress={signOut} style={styles.out} accessibilityRole="button">
          <Text style={styles.outText}>Cerrar sesión</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: g.bg },
  body: { flex: 1, justifyContent: "center", paddingHorizontal: 24, gap: 8 },
  hello: { fontFamily: fonts.title, fontSize: 34, letterSpacing: -1, color: g.ink },
  sub: { fontFamily: fonts.body, fontSize: 16, color: g.ink, opacity: 0.8 },
  card: { marginTop: 20, padding: 18, borderRadius: 24, backgroundColor: g.card },
  label: { fontFamily: fonts.bodySemi, fontSize: 13, color: g.ink, opacity: 0.7 },
  value: { fontFamily: fonts.titleSemi, fontSize: 22, color: g.ink },
  list: { fontFamily: fonts.bodyMedium, fontSize: 16, lineHeight: 22, color: g.ink },
  out: {
    marginTop: 20,
    alignSelf: "flex-start",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 22,
    backgroundColor: g.soft,
  },
  outText: { fontFamily: fonts.bodySemi, fontSize: 15, color: g.ink },
});
