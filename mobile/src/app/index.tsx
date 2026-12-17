/**
 * Pantalla de prueba del paso 11a: comprueba tipografías, colores y conexión.
 * Se reemplaza por el Inicio real en el paso 11c.
 */
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { supabase } from "@/lib/supabase";
import { fonts, grains } from "@/theme";

const g = grains.maiz;

type Status = "probando" | "ok" | "error";

export default function Index() {
  const [status, setStatus] = useState<Status>("probando");
  const [detail, setDetail] = useState("");

  useEffect(() => {
    // Sin código de invitación la tabla devuelve vacío, pero si responde
    // sin error quiere decir que la conexión con Supabase funciona.
    supabase
      .from("content_version")
      .select("version")
      .then(({ error }) => {
        if (error) {
          setStatus("error");
          setDetail(error.message);
        } else {
          setStatus("ok");
        }
      });
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Surveyor</Text>
      <Text style={styles.body}>Guía del perito de granos</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Conexión con Supabase</Text>
        <Text style={styles.value}>
          {status === "probando" && "Probando…"}
          {status === "ok" && "Conectado"}
          {status === "error" && `Error: ${detail}`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: g.bg,
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 8,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 48,
    letterSpacing: -1.5,
    color: g.ink,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 17,
    color: g.ink,
  },
  card: {
    marginTop: 24,
    padding: 18,
    borderRadius: 24,
    backgroundColor: g.card,
    gap: 4,
  },
  label: {
    fontFamily: fonts.bodySemi,
    fontSize: 13,
    color: g.ink,
    opacity: 0.7,
  },
  value: {
    fontFamily: fonts.titleSemi,
    fontSize: 20,
    color: g.ink,
  },
});
