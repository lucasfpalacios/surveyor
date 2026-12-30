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

export type Person = {
  fullName: string;
  role: "inspector" | "admin";
  /** Número de la persona en el servidor (su carpeta de fotos). null hasta la primera consulta */
  personId: number | null;
  /** Ruta de la foto en el bucket avatars, o null si no tiene */
  avatarPath: string | null;
};

/** Una fila de my_access() en el servidor */
type AccessRow = {
  active: boolean;
  full_name: string;
  role: "inspector" | "admin";
  person_id: number;
  avatar_path: string | null;
};

export type AccessStatus = "loading" | "signed-out" | "active" | "revoked";

/** Por qué no se pudo ingresar (cada motivo tiene su texto en los tres idiomas) */
export type RedeemError = "invalidCode" | "disabled" | "offline" | "notValidated" | "generic";

type AccessState = {
  status: AccessStatus;
  person: Person | null;
  /** Canjea el código en este dispositivo. Devuelve el motivo del error, o null si salió bien. */
  redeem: (code: string) => Promise<RedeemError | null>;
  signOut: () => Promise<void>;
  /** Cambia datos de la persona en la app (y en lo guardado), ej. después de editar el perfil */
  updatePerson: (patch: Partial<Person>) => void;
};

const STORAGE_KEY = "surveyor.access";

type Cached = { status: "active" | "revoked"; person: Person };

function readCache(): Cached | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw) as Cached;
    // Lo guardado por versiones anteriores no tenía número ni foto
    const old: Partial<Person> = cached.person;
    cached.person = { ...cached.person, personId: old.personId ?? null, avatarPath: old.avatarPath ?? null };
    return cached;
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
      const fresh = await fetchAccess();
      if (cancelled || fresh === undefined) return; // sin señal: seguimos con lo guardado
      apply(fresh);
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
        if (error) return errorFor(error.message);
      }

      // 2. Canjear el código
      const { data: rows, error } = await supabase.rpc("redeem_invite", { code });
      if (error) return errorFor(error.message);

      const row = Array.isArray(rows) ? rows[0] : null;
      if (!row) return "notValidated";

      // 3. Traer los datos completos (número de persona y foto); si falla, alcanza con el canje
      const fresh = await fetchAccess();
      apply(
        fresh ?? {
          status: "active",
          person: { fullName: row.full_name, role: row.role, personId: null, avatarPath: null },
        },
      );
      return null;
    },
    [apply],
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    apply(null);
  }, [apply]);

  const updatePerson = useCallback((patch: Partial<Person>) => {
    setPerson((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      writeCache({ status: "active", person: next });
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ status, person, redeem, signOut, updatePerson }),
    [status, person, redeem, signOut, updatePerson],
  );

  return <AccessContext.Provider value={value}>{children}</AccessContext.Provider>;
}

export function useAccess() {
  const ctx = useContext(AccessContext);
  if (!ctx) throw new Error("useAccess tiene que usarse dentro de <AccessProvider>");
  return ctx;
}

/**
 * Pregunta al servidor el acceso de este dispositivo.
 * undefined = sin señal; null = el dispositivo no tiene persona (hay que ingresar de nuevo).
 */
async function fetchAccess(): Promise<Cached | null | undefined> {
  const { data, error } = await supabase.rpc("my_access");
  if (error) return undefined;
  const row = (Array.isArray(data) ? data[0] : null) as AccessRow | null | undefined;
  if (!row) return null;
  return {
    status: row.active ? "active" : "revoked",
    person: {
      fullName: row.full_name,
      role: row.role,
      personId: row.person_id ?? null,
      avatarPath: row.avatar_path ?? null,
    },
  };
}

function errorFor(raw: string): RedeemError {
  const text = raw.toLowerCase();
  if (raw.includes("invalid_code")) return "invalidCode";
  if (text.includes("anonymous")) return "disabled";
  if (text.includes("network") || text.includes("fetch")) return "offline";
  return "generic";
}
