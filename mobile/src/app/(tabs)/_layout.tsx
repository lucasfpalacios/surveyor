/**
 * Las tres secciones con la barra de abajo: Inicio, Contratos y Calcular.
 * La barra se dibuja una sola vez acá, así no se mueve al cambiar de sección.
 * Entre secciones, las pantallas se funden (sin deslizarse de costado).
 */
import { Tabs } from "expo-router/js-tabs";
import { Easing, StyleSheet } from "react-native";
import Animated from "react-native-reanimated";

import { BarColorsProvider, useBarColor, useBarColors } from "@/components/home/BarColors";
import { BottomNav } from "@/components/home/BottomNav";

/** Tiempo del fundido entre secciones */
const FADE_MS = 200;

export default function TabsLayout() {
  return (
    <BarColorsProvider>
      <Sections />
    </BarColorsProvider>
  );
}

function Sections() {
  const { reduceMotion } = useBarColors();
  // Fondo de atrás con el color de la sección: durante el fundido no se ve blanco
  const bg = useBarColor("bg", "backgroundColor");

  return (
    <Animated.View style={[styles.flex, bg]}>
      <Tabs
        tabBar={(props) => <BottomNav {...props} />}
        screenOptions={{
          headerShown: false,
          sceneStyle: styles.transparent,
          // Con "Reducir movimiento" el cambio es directo
          animation: reduceMotion ? "none" : "fade",
          transitionSpec: {
            animation: "timing",
            config: { duration: reduceMotion ? 0 : FADE_MS, easing: Easing.out(Easing.quad) },
          },
        }}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="contratos" />
        <Tabs.Screen name="calcular" />
      </Tabs>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  transparent: { backgroundColor: "transparent" },
});
