/**
 * Contratos tiene su propia pila: el detalle se abre adentro de la sección,
 * con la barra de abajo siempre visible. Volver regresa a la lista.
 */
import { Stack } from "expo-router";

export default function ContratosLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
