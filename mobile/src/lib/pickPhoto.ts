/**
 * Elegir la foto de perfil: con la cámara o desde la galería, recortada en cuadrado.
 * Devuelve la dirección de la foto en el teléfono, null si se canceló,
 * o "denied" si no hay permiso.
 */
import * as ImagePicker from "expo-image-picker";

export type PhotoSource = "camera" | "library";

export async function pickPhoto(source: PhotoSource): Promise<string | null | "denied"> {
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: "images",
    allowsEditing: true,
    // En Android el recorte se ajusta a esta proporción; en iPhone siempre es cuadrado
    aspect: [1, 1],
    quality: 1,
  };

  if (source === "camera") {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return "denied";
    const result = await ImagePicker.launchCameraAsync(options);
    return result.canceled ? null : (result.assets[0]?.uri ?? null);
  }

  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return "denied";
  const result = await ImagePicker.launchImageLibraryAsync(options);
  return result.canceled ? null : (result.assets[0]?.uri ?? null);
}
