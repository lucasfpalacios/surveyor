/**
 * Círculo del perfil: la foto; si no hay, las iniciales; si tampoco, un ícono de persona.
 * Los colores llegan de afuera (en el Inicio cambian al deslizar).
 */
import { Image } from "expo-image";
import type { ColorValue, StyleProp, TextStyle, ViewStyle } from "react-native";
import { StyleSheet } from "react-native";
import Animated, { type AnimatedStyle } from "react-native-reanimated";

import { Icon } from "@/components/Icon";
import { fonts } from "@/theme";

type Props = {
  size: number;
  photoUrl: string | null;
  /** Clave para guardar la foto en disco (la ruta en el servidor) */
  photoKey: string | null;
  initials: string | null;
  /** Fondo del círculo */
  fill: StyleProp<AnimatedStyle<ViewStyle>>;
  /** Color de las iniciales */
  text: StyleProp<AnimatedStyle<TextStyle>>;
  /** Color del ícono de persona */
  iconColor: ColorValue;
};

export function Avatar({ size, photoUrl, photoKey, initials, fill, text, iconColor }: Props) {
  const round = { width: size, height: size, borderRadius: size / 2 };

  return (
    <Animated.View style={[styles.circle, round, fill]}>
      {photoUrl ? (
        <Image
          source={{ uri: photoUrl, cacheKey: photoKey ?? undefined }}
          cachePolicy="disk"
          transition={150}
          style={round}
          contentFit="cover"
          accessibilityIgnoresInvertColors
        />
      ) : initials ? (
        <Animated.Text
          style={[styles.initials, { fontSize: size * 0.38 }, text]}
          numberOfLines={1}
          allowFontScaling={false}
        >
          {initials}
        </Animated.Text>
      ) : (
        <Icon name="person" size={size * 0.5} color={iconColor} />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: "center", justifyContent: "center", overflow: "hidden" },
  initials: { fontFamily: fonts.bodyBold, letterSpacing: 0.3 },
});
