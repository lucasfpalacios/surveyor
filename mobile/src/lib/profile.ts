/**
 * Perfil del perito: nombre y foto, iguales en todos sus dispositivos.
 *
 * - El nombre y la ruta de la foto vienen de my_access() (ver access.tsx) y quedan
 *   guardados en el teléfono, así el encabezado se ve al instante y sin señal.
 * - La foto está en el bucket privado `avatars`, en avatars/<person_id>/<hora>.jpg.
 *   Para mostrarla se pide un enlace firmado que dura 1 hora; expo-image la guarda
 *   en disco con la ruta como clave, así se sigue viendo sin señal.
 * - Los cambios se ven en el momento. Si el servidor no los guarda, vuelven atrás
 *   y aparece un aviso.
 */
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import { useAccess } from "@/lib/access";
import { checkName, initialsOf } from "@/lib/profileName";
import { supabase } from "@/lib/supabase";

const BUCKET = "avatars";
/** Tamaño de la foto que se sube (cuadrada) */
const PHOTO_SIZE = 512;
/** Cuánto dura el enlace firmado de la foto, en segundos */
const URL_SECONDS = 60 * 60;
/** Último enlace firmado, para mostrar la foto antes de que responda el servidor */
const URL_KEY = "surveyor.avatarUrl";

/** Por qué no se guardó un cambio (cada motivo tiene su texto) */
export type ProfileError = "saveFailed" | "nameEmpty" | "nameTooLong";

// ─── Estado compartido entre el encabezado y la pantalla de perfil ───────────

type Shared = {
  /** Foto elegida que todavía se está subiendo (null = se está quitando) */
  pendingPhoto: { uri: string | null } | null;
  saving: boolean;
  error: ProfileError | null;
};

let shared: Shared = { pendingPhoto: null, saving: false, error: null };
const listeners = new Set<() => void>();

function setShared(patch: Partial<Shared>) {
  shared = { ...shared, ...patch };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getShared = () => shared;

// ─── Enlace firmado de la foto ───────────────────────────────────────────────

type SignedUrl = { path: string; url: string };

function readUrlCache(): SignedUrl | null {
  try {
    const raw = localStorage.getItem(URL_KEY);
    return raw ? (JSON.parse(raw) as SignedUrl) : null;
  } catch {
    return null;
  }
}

function writeUrlCache(value: SignedUrl) {
  try {
    localStorage.setItem(URL_KEY, JSON.stringify(value));
  } catch {
    // Sin almacenamiento: se vuelve a pedir la próxima vez
  }
}

async function signUrl(path: string): Promise<SignedUrl | null> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, URL_SECONDS);
  if (error || !data) return null;
  const value = { path, url: data.signedUrl };
  writeUrlCache(value);
  return value;
}

/** Enlace para mostrar la foto de `path` (lo guardado primero, después uno nuevo) */
function usePhotoUrl(path: string | null) {
  const [signed, setSigned] = useState<SignedUrl | null>(() => readUrlCache());

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    signUrl(path).then((value) => {
      if (!cancelled && value) setSigned(value);
    });
    return () => {
      cancelled = true;
    };
  }, [path]);

  if (!path) return null;
  if (signed?.path === path) return signed.url;
  // Recién subida desde otra pantalla: su enlace ya quedó guardado en el teléfono
  const cached = readUrlCache();
  return cached?.path === path ? cached.url : null;
}

// ─── Servidor ────────────────────────────────────────────────────────────────

async function saveProfile(fullName: string, avatarPath: string | null) {
  const { error } = await supabase.rpc("update_my_profile", {
    p_full_name: fullName,
    p_avatar_path: avatarPath,
  });
  if (error) throw error;
}

async function removeFile(path: string | null) {
  if (!path) return;
  // Si falla, queda un archivo de más en el bucket: no afecta lo que se ve
  await supabase.storage.from(BUCKET).remove([path]).catch(() => {});
}

/** Achica la foto a 512 × 512 en JPEG y devuelve sus bytes */
async function preparePhoto(uri: string) {
  const image = await ImageManipulator.manipulate(uri)
    .resize({ width: PHOTO_SIZE, height: PHOTO_SIZE })
    .renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
  if (!saved.base64) throw new Error("no_base64");
  return base64ToBytes(saved.base64);
}

function base64ToBytes(base64: string) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// ─── El hook ─────────────────────────────────────────────────────────────────

export function useProfile() {
  const { person, updatePerson } = useAccess();
  const { pendingPhoto, saving, error } = useSyncExternalStore(subscribe, getShared, getShared);

  const name = person?.fullName ?? "";
  const avatarPath = person?.avatarPath ?? null;
  const personId = person?.personId ?? null;
  const signedUrl = usePhotoUrl(avatarPath);

  // Mientras se guarda, se ve la foto nueva (o ninguna, si se está quitando)
  const photoUrl = pendingPhoto ? pendingPhoto.uri : signedUrl;
  // Clave del disco de expo-image: la ruta, que no cambia aunque cambie el enlace
  const photoKey = pendingPhoto ? pendingPhoto.uri : avatarPath;

  const updateName = useCallback(
    async (raw: string) => {
      const check = checkName(raw);
      if (!check.ok) {
        setShared({ error: check.reason === "empty" ? "nameEmpty" : "nameTooLong" });
        return false;
      }
      if (check.name === name) return true;

      const before = name;
      updatePerson({ fullName: check.name });
      setShared({ saving: true, error: null });
      try {
        await saveProfile(check.name, avatarPath);
        setShared({ saving: false });
        return true;
      } catch {
        updatePerson({ fullName: before });
        setShared({ saving: false, error: "saveFailed" });
        return false;
      }
    },
    [name, avatarPath, updatePerson],
  );

  const updatePhoto = useCallback(
    async (uri: string | null) => {
      const before = avatarPath;
      setShared({ pendingPhoto: { uri }, saving: true, error: null });
      let uploaded: string | null = null;
      try {
        if (uri) {
          if (personId === null) throw new Error("no_person");
          // Nombre nuevo cada vez: así ningún caché muestra la foto vieja
          uploaded = `${personId}/${Date.now()}.jpg`;
          const bytes = await preparePhoto(uri);
          const { error: uploadError } = await supabase.storage
            .from(BUCKET)
            .upload(uploaded, bytes, { contentType: "image/jpeg" });
          if (uploadError) {
            uploaded = null;
            throw uploadError;
          }
        }
        await saveProfile(name, uploaded);
        // Pedir el enlace antes de soltar la foto local, para que no parpadee
        if (uploaded) await signUrl(uploaded);
        updatePerson({ avatarPath: uploaded });
        setShared({ pendingPhoto: null, saving: false });
        await removeFile(before);
      } catch {
        // No quedó guardada: borrar lo que se haya subido y volver a la foto anterior
        await removeFile(uploaded);
        setShared({ pendingPhoto: null, saving: false, error: "saveFailed" });
      }
    },
    [name, avatarPath, personId, updatePerson],
  );

  const clearError = useCallback(() => setShared({ error: null }), []);

  return {
    name,
    role: person?.role ?? "inspector",
    photoUrl,
    photoKey,
    initials: initialsOf(name),
    updateName,
    updatePhoto,
    saving,
    error,
    clearError,
  };
}
