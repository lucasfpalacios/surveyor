/**
 * Acceso a la app: ¿este dispositivo ya canjeó un código de invitación?
 *
 * - Sin sesión o sin código canjeado → pantalla de ingreso.
 * - Con código canjeado y persona activa → la app.
 * - Persona dada de baja → pantalla de ingreso con aviso.
 *
 * El último estado conocido se guarda en el dispositivo, así la app
 * abre sin señal. Cuando hay conexión, se vuelve a consultar al servidor.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { supabase } from "@/lib/supabase";

export type Person = { fullName: string; role: "inspector" | "admin" };

export type AccessStatus = "loading" | "signed-out" | "active" | "revoked";

type AccessState = {
  status: AccessStatus;
  person: Person | null;
  /** Canjea el código en este dispositivo. Devuelve un mensaje de error o null. */
  redeem: (code: string) => Promise<string | null>;
  signOut: () => Promise<void>;
};

const STORAGE_KEY = "surveyor.access";

type Cached = { status: "active" | "revoked"; person: Person };

function readCache(): Cached | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Cached) : null;
  } catch {
    return null;
  }
}

function writeCache(value: Cached | null) {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Sin almacenamiento (por ejemplo, en el servidor web): no se guarda.
  }
}

const AccessContext = createContext<AccessState | null>(null);

export function AccessProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AccessStatus>("loading");
  const [person, setPerson] = useState<Person | null>(null);

  const apply = useCallback((value: Cached | null) => {
    writeCache(value);
    setPerson(value?.person ?? null);
    setStatus(value?.status ?? "signed-out");
  }, []);

  // Al abrir la app
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        if (!cancelled) apply(null);
        return;
      }

      // Primero, lo último que sabíamos (funciona sin señal)
      const cached = readCache();
      if (!cancelled) {
        setPerson(cached?.person ?? null);
        setStatus(cached?.status ?? "signed-out");
      }

      // Después, preguntar al servidor si sigue activo
      const { data: rows, error } = await supabase.rpc("my_access");
      if (cancelled || error) return; // sin señal: seguimos con lo guardado
      const row = Array.isArray(rows) ? rows[0] : null;
      if (!row) {
        apply(null);
      } else {
        apply({
          status: row.active ? "active" : "revoked",
          person: { fullName: row.full_name, role: row.role },
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [apply]);

  const redeem = useCallback(
    async (code: string) => {
      // 1. Entrar como usuario anónimo, si todavía no hay sesión
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        const { error } = await supabase.auth.signInAnonymously();
        if (error) return messageFor(error.message);
      }

      // 2. Canjear el código
      const { data: rows, error } = await supabase.rpc("redeem_invite", { code });
      if (error) return messageFor(error.message);

      const row = Array.isArray(rows) ? rows[0] : null;
      if (!row) return "No pudimos validar el código. Probá de nuevo.";
      apply({ status: "active", person: { fullName: row.full_name, role: row.role } });
      return null;
    },
    [apply],
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    apply(null);
  }, [apply]);

  const value = useMemo(
    () => ({ status, person, redeem, signOut }),
    [status, person, redeem, signOut],
  );

  return <AccessContext.Provider value={value}>{children}</AccessContext.Provider>;
}

export function useAccess() {
  const ctx = useContext(AccessContext);
  if (!ctx) throw new Error("useAccess tiene que usarse dentro de <AccessProvider>");
  return ctx;
}

function messageFor(raw: string): string {
  if (raw.includes("invalid_code")) {
    return "El código no es válido o fue dado de baja. Revisalo con el administrador.";
  }
  if (raw.toLowerCase().includes("anonymous")) {
    return "El ingreso está desactivado en el servidor. Avisale al administrador.";
  }
  if (raw.toLowerCase().includes("network") || raw.toLowerCase().includes("fetch")) {
    return "Sin conexión. La primera vez necesitás señal para ingresar.";
  }
  return "No pudimos ingresar. Probá de nuevo en un momento.";
}
