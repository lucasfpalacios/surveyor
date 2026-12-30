/**
 * Pestaña "Rubros": una tarjeta por rubro. Si tiene subrubros, al tocarla
 * se despliegan con su foto y su descripción.
 */
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Icon } from "@/components/Icon";
import { localized, useLang } from "@/i18n";
import type { Factor, SubFactor } from "@/lib/standard";
import { fonts, type GrainPalette } from "@/theme";

type Props = { factors: Factor[]; palette: GrainPalette };

export function FactorsTab({ factors, palette: p }: Props) {
  const { t } = useLang();
  if (factors.length === 0) {
    return <Text style={[styles.empty, { color: p.ink }]}>{t("standard.noFactors")}</Text>;
  }
  return (
    <View style={styles.wrap}>
      {factors.map((f) => (
        <FactorCard key={f.id} factor={f} palette={p} />
      ))}
    </View>
  );
}

function FactorCard({ factor, palette: p }: { factor: Factor; palette: GrainPalette }) {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false);
  const count = factor.children.length;
  const hasChildren = count > 0;
  const description = localized(factor, "description", lang);

  const header = (
    <View style={styles.header}>
      <View style={styles.flex}>
        <Text style={[styles.name, { color: p.ink }]}>{localized(factor, "name", lang)}</Text>
        {hasChildren && (
          <Text style={[styles.count, { color: p.ink }]}>
            {count === 1 ? t("standard.subfactorsOne") : t("standard.subfactorsMany", { count })}
          </Text>
        )}
      </View>
      {hasChildren && <Icon name={open ? "collapse" : "expand"} size={18} color={p.ink} />}
    </View>
  );

  return (
    <View style={[styles.card, { backgroundColor: p.card }]}>
      {hasChildren ? (
        <Pressable
          onPress={() => setOpen((v) => !v)}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
        >
          {header}
        </Pressable>
      ) : (
        header
      )}

      {/* Sin subrubros: su propia descripción */}
      {!hasChildren && description ? (
        <Text style={[styles.description, { color: p.ink }]}>{description}</Text>
      ) : null}

      {open &&
        factor.children.map((c) => <SubFactorRow key={c.id} item={c} palette={p} />)}
    </View>
  );
}

function SubFactorRow({ item, palette: p }: { item: SubFactor; palette: GrainPalette }) {
  const { t, lang } = useLang();
  const name = localized(item, "name", lang);
  const description = localized(item, "description", lang);
  return (
    <View style={[styles.sub, { borderTopColor: p.line }]}>
      <View style={[styles.thumb, { backgroundColor: p.bg }]}>
        {item.photoUrl ? (
          <Image
            source={{ uri: item.photoUrl }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            accessibilityLabel={t("standard.photo", { name })}
          />
        ) : (
          // Sin foto todavía: un grano dibujado en el color de la mercadería
          <View style={[styles.grain, { borderColor: p.ink }]}>
            <View style={[styles.grainLine, { backgroundColor: p.ink }]} />
          </View>
        )}
      </View>
      <View style={styles.flex}>
        <Text style={[styles.subName, { color: p.ink }]}>{name}</Text>
        {description ? (
          <Text style={[styles.description, styles.subDescription, { color: p.ink }]}>
            {description}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  flex: { flex: 1 },
  card: { borderRadius: 24, padding: 18 },
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  name: { fontFamily: fonts.bodyBold, fontSize: 16 },
  count: { fontFamily: fonts.body, fontSize: 13, marginTop: 2, opacity: 0.7 },
  description: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, marginTop: 8, opacity: 0.85 },
  sub: {
    flexDirection: "row",
    gap: 12,
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 16,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  grain: {
    width: 18,
    height: 26,
    borderRadius: 10,
    borderWidth: 2.5,
    opacity: 0.35,
    alignItems: "center",
    justifyContent: "center",
  },
  grainLine: { width: 2.5, height: 13, borderRadius: 2 },
  subName: { fontFamily: fonts.bodySemi, fontSize: 15 },
  subDescription: { marginTop: 3 },
  empty: { fontFamily: fonts.body, fontSize: 15, textAlign: "center", opacity: 0.75 },
});
