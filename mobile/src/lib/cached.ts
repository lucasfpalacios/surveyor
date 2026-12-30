/**
 * Datos del servidor con copia en el dispositivo.
 *
 * 1. Al abrir, se muestra lo último guardado (funciona sin señal).
 * 2. Después se pide al servidor; si responde, se actualiza y se guarda.
 *
 * Estados:
 * - loading: todavía no hay nada para mostrar
 * - fresh: recién descargado
 * - cached: sin señal, se muestra lo guardado
 * - error: sin señal y sin nada guardado
 */
import { useCallback, useEffect, useState } from "react";

export type CachedStatus = "loading" | "fresh" | "cached" | "error";

/** Cuándo fue la última descarga que salió bien (para el Perfil) */
const LAST_SYNC_KEY = "surveyor.lastSync";

/** Fecha y hora de la última descarga que salió bien, o null si nunca hubo una */
export function readLastSync(): Date | null {
  const at = readCache<number>(LAST_SYNC_KEY);
  return typeof at === "number" ? new Date(at) : null;
}

function readCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sin almacenamiento (por ejemplo, en el servidor web): no se guarda.
  }
}

/**
 * `fetcher` pide los datos al servidor. Si no hay señal tiene que lanzar un error;
 * si responde pero no hay nada (ej. un contrato que no existe), devuelve null.
 * Tiene que ser estable (useCallback), porque cada cambio vuelve a pedir los datos.
 */
export function useCached<T>(key: string, fetcher: () => Promise<T | null>) {
  const [data, setData] = useState<T | null>(() => readCache<T>(key));
  const [status, setStatus] = useState<CachedStatus>(() => (data !== null ? "cached" : "loading"));

  const onResult = useCallback(
    (fresh: T | null) => {
      writeCache(key, fresh);
      writeCache(LAST_SYNC_KEY, Date.now());
      setData(fresh);
      setStatus("fresh");
    },
    [key],
  );

  const onOffline = useCallback(() => {
    setStatus((prev) => (prev === "loading" || prev === "error" ? "error" : "cached"));
  }, []);

  useEffect(() => {
    fetcher().then(onResult, onOffline);
  }, [fetcher, onResult, onOffline]);

  const reload = useCallback(() => {
    fetcher().then(onResult, onOffline);
  }, [fetcher, onResult, onOffline]);

  return { data, status, reload };
}
