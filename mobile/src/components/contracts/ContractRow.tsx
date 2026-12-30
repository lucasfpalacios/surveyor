/**
 * Una fila de la lista de contratos: círculo con la abreviatura (en el color
 * del grano del contrato), el código y de qué trata.
 */
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Icon } from "@/components/Icon";
import { localized, useLang } from "@/i18n";
import { contractAbbreviation } from "@/lib/contractCode";
import { contractPalette, type ContractSummary } from "@/lib/contracts";
import { fonts, type GrainPalette } from "@/theme";

type Props = { contract: ContractSummary; palette: GrainPalette };

export function ContractRow({ contract, palette: p }: Props) {
  const { t, lang } = useLang();
  const badge = contractPalette(contract);
  const section = localized(contract, "section", lang);
  const detail = contract.commodity
    ? [localized(contract.commodity, "name", lang), section].filter(Boolean).join(" · ")
    : section;

  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/contratos/[id]", params: { id: String(contract.id) } })
      }
      accessibilityRole="button"
      accessibilityLabel={[contract.code, detail, contract.published ? "" : t("contracts.draft")]
        .filter(Boolean)
        .join(". ")}
      style={({ pressed }) => [styles.row, { backgroundColor: p.card }, pressed && styles.pressed]}
    >
      <View style={[styles.badge, { backgroundColor: badge.bg }]}>
        <Text style={[styles.badgeText, { color: badge.ink }]}>
          {contractAbbreviation(contract.code)}
        </Text>
      </View>

      <View style={styles.flex}>
        <View style={styles.titleRow}>
          <Text style={[styles.code, { color: p.ink }]}>{contract.code}</Text>
          {/* Solo los administradores reciben contratos sin publicar */}
          {!contract.published && (
            <View style={[styles.draft, { borderColor: p.ink }]}>
              <Text style={[styles.draftText, { color: p.ink }]}>{t("contracts.draft")}</Text>
            </View>
          )}
        </View>
        {detail ? (
          <Text style={[styles.detail, { color: p.ink }]} numberOfLines={1}>
            {detail}
          </Text>
        ) : null}
      </View>

      <Icon name="forward" size={16} color={p.navOff} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: 24,
  },
  pressed: { opacity: 0.7 },
  badge: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
  badgeText: { fontFamily: fonts.title, fontSize: 14, letterSpacing: -0.3 },
  flex: { flex: 1 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  code: { fontFamily: fonts.bodyBold, fontSize: 17 },
  detail: { fontFamily: fonts.body, fontSize: 14, marginTop: 2, opacity: 0.75 },
  draft: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 1 },
  draftText: { fontFamily: fonts.bodySemi, fontSize: 11 },
});
