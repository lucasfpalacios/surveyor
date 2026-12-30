// Idiomas: tiene que cargarse antes que cualquier pantalla
import "@/i18n";

import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import { AccessProvider, useAccess } from "@/lib/access";
import { fontFiles } from "@/theme";

// Mantener la pantalla de carga hasta tener tipografías y acceso
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts(fontFiles);

  if (!loaded && !error) {
    return null;
  }

  return (
    <AccessProvider>
      <Routes />
    </AccessProvider>
  );
}

function Routes() {
  const { status } = useAccess();

  useEffect(() => {
    if (status !== "loading") {
      SplashScreen.hideAsync();
    }
  }, [status]);

  if (status === "loading") {
    return null;
  }

  const active = status === "active";

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Con acceso: la app */}
      <Stack.Protected guard={active}>
        <Stack.Screen name="index" />
        <Stack.Screen name="grano/[id]" />
        <Stack.Screen name="calcular" />
        <Stack.Screen name="contratos/index" />
        <Stack.Screen name="contratos/[id]" />
        <Stack.Screen name="ajustes" />
      </Stack.Protected>
      {/* Sin acceso: solo el ingreso */}
      <Stack.Protected guard={!active}>
        <Stack.Screen name="ingreso" />
      </Stack.Protected>
    </Stack>
  );
}
