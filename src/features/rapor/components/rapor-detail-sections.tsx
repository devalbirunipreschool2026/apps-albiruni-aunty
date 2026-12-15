import { StyleSheet, Text, View } from "react-native";
import type { RaporItem } from "@/shared/api/types";
import { SectionCard } from "@/shared/ui/section-card";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";

export function RaporGrowthSection({ rapor }: { rapor: RaporItem }) {
  const theme = useAppTheme();
  const rows = rapor.pertumbuhans ?? [];

  return (
    <SectionCard title="Pertumbuhan Bulanan (WHO)" tone="mint">
      {rows.length === 0 ? (
        <Text style={[theme.typography.body, { color: theme.textMuted }]}>
          Belum ada catatan pengukuran pertumbuhan.
        </Text>
      ) : (
        rows.map((p) => (
          <View
            key={p.bulan}
            style={{
              borderBottomWidth: theme.borderWidths.hairline,
              borderBottomColor: theme.border,
              paddingVertical: theme.spacing.sm,
              gap: theme.spacing.xxs,
            }}
          >
            <Text style={[theme.typography.bodyStrong, { color: theme.text }]}>
              {p.nama_bulan ?? `Bulan ${p.bulan}`}
            </Text>
            <Text
              style={[
                theme.typography.caption,
                theme.typography.tabular,
                { color: theme.textMuted },
              ]}
            >
              BB {p.berat_badan ?? "-"} kg · TB {p.tinggi_badan ?? "-"} cm · LK{" "}
              {p.lingkar_kepala ?? "-"} cm
            </Text>
          </View>
        ))
      )}
    </SectionCard>
  );
}

export function RaporDevelopmentSection({ rapor }: { rapor: RaporItem }) {
  const theme = useAppTheme();
  const rows = rapor.perkembangans ?? [];

  return (
    <SectionCard title="Aspek Perkembangan">
      {rows.length === 0 ? (
        <Text style={[theme.typography.body, { color: theme.textMuted }]}>
          Belum ada catatan perkembangan siswa.
        </Text>
      ) : (
        rows.map((item) => (
          <View
            key={item.aspek}
            style={{
              borderBottomWidth: theme.borderWidths.hairline,
              borderBottomColor: theme.border,
              paddingVertical: theme.spacing.sm,
              gap: theme.spacing.xs,
            }}
          >
            <View style={[styles.aspectHead, { gap: theme.spacing.sm }]}>
              <Text
                style={[
                  theme.typography.bodyStrong,
                  styles.flexOne,
                  { color: theme.text },
                ]}
              >
                {item.aspek_label ?? item.aspek}
              </Text>
              <StatusPill
                label={item.status ?? "-"}
                tone={item.status ? "emerald" : "neutral"}
              />
            </View>
            {item.narasi ? (
              <Text style={[theme.typography.body, { color: theme.textMuted }]}>
                {item.narasi}
              </Text>
            ) : null}
          </View>
        ))
      )}
    </SectionCard>
  );
}

export function RaporClosingSection({ rapor }: { rapor: RaporItem }) {
  const theme = useAppTheme();
  const hasClosing = Boolean(
    rapor.penutup_umum ||
      rapor.penutup_motivasi_orangtua ||
      rapor.penutup_penguatan_positif
  );

  if (!hasClosing) {
    return null;
  }

  return (
    <SectionCard title="Catatan Penutup" tone="rose">
      {rapor.penutup_umum ? (
        <View style={{ gap: theme.spacing.xxs }}>
          <Text style={[theme.typography.caption, { color: theme.textMuted }]}>
            Penutup Umum
          </Text>
          <Text style={[theme.typography.body, { color: theme.text }]}>
            {rapor.penutup_umum}
          </Text>
        </View>
      ) : null}
      {rapor.penutup_motivasi_orangtua ? (
        <View style={{ gap: theme.spacing.xxs }}>
          <Text style={[theme.typography.caption, { color: theme.textMuted }]}>
            Motivasi Orang Tua
          </Text>
          <Text style={[theme.typography.body, { color: theme.text }]}>
            {rapor.penutup_motivasi_orangtua}
          </Text>
        </View>
      ) : null}
      {rapor.penutup_penguatan_positif ? (
        <View style={{ gap: theme.spacing.xxs }}>
          <Text style={[theme.typography.caption, { color: theme.textMuted }]}>
            Penguatan Positif
          </Text>
          <Text style={[theme.typography.body, { color: theme.text }]}>
            {rapor.penutup_penguatan_positif}
          </Text>
        </View>
      ) : null}
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  aspectHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  flexOne: {
    flex: 1,
  },
});
