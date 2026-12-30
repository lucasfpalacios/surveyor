/**
 * Íconos del sistema: SF Symbols en iPhone y Material Symbols en Android y web.
 * Cada ícono de la app se nombra una sola vez acá.
 */
import { SymbolView } from "expo-symbols";
import type { ColorValue } from "react-native";

const icons = {
  search: { ios: "magnifyingglass", android: "search", web: "search" },
  home: { ios: "house.fill", android: "home", web: "home" },
  contracts: { ios: "doc.text", android: "description", web: "description" },
  calculate: { ios: "function", android: "calculate", web: "calculate" },
  saved: { ios: "bookmark", android: "bookmark", web: "bookmark" },
  grades: { ios: "list.bullet.rectangle", android: "checklist", web: "checklist" },
  photos: { ios: "photo.on.rectangle", android: "photo_library", web: "photo_library" },
  scale: { ios: "scalemass", android: "scale", web: "scale" },
  convert: { ios: "arrow.left.arrow.right", android: "swap_horiz", web: "swap_horiz" },
  back: { ios: "chevron.left", android: "arrow_back", web: "arrow_back" },
  expand: { ios: "chevron.down", android: "expand_more", web: "expand_more" },
  collapse: { ios: "chevron.up", android: "expand_less", web: "expand_less" },
  swap: { ios: "arrow.up.arrow.down", android: "swap_vert", web: "swap_vert" },
  backspace: { ios: "delete.left", android: "backspace", web: "backspace" },
  check: { ios: "checkmark", android: "check", web: "check" },
  external: { ios: "arrow.up.right.square", android: "open_in_new", web: "open_in_new" },
  forward: { ios: "chevron.right", android: "chevron_right", web: "chevron_right" },
  close: { ios: "xmark", android: "close", web: "close" },
  person: { ios: "person.fill", android: "person", web: "person" },
  camera: { ios: "camera", android: "photo_camera", web: "photo_camera" },
  mail: { ios: "envelope", android: "mail", web: "mail" },
  refresh: { ios: "arrow.clockwise", android: "refresh", web: "refresh" },
  trash: { ios: "trash", android: "delete", web: "delete" },
  logout: {
    ios: "rectangle.portrait.and.arrow.right",
    android: "logout",
    web: "logout",
  },
} as const;

export type IconName = keyof typeof icons;

type Props = { name: IconName; size?: number; color: ColorValue };

export function Icon({ name, size = 22, color }: Props) {
  return <SymbolView name={icons[name]} size={size} tintColor={color} />;
}
