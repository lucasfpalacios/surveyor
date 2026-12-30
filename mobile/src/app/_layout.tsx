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
        {/* Inicio, Contratos y Calcular, con la barra de abajo */}
        <Stack.Screen name="(tabs)" />
        {/* Se abren encima de las secciones, sin barra */}
        <Stack.Screen name="grano/[id]" />
        {/* Perfil: hoja que sube desde abajo y se cierra deslizando hacia abajo */}
        <Stack.Screen
          name="perfil"
          options={{
            presentation: "formSheet",
            sheetAllowedDetents: [1],
            sheetGrabberVisible: true,
            sheetCornerRadius: 28,
          }}
        />
      </Stack.Protected>
      {/* Sin acceso: solo el ingreso */}
      <Stack.Protected guard={!active}>
        <Stack.Screen name="ingreso" />
      </Stack.Protected>
    </Stack>
  );
}
