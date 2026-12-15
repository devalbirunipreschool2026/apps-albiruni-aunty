import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import type { DailyReportItem } from "@/shared/api/types";
import { SectionCard } from "@/shared/ui/section-card";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";
import { layoutBounds } from "@/shared/ui/tokens";

function InfoLine({ label, value }: { label: string; value: string }) {
  const theme = useAppTheme();

  return (
    <View
      style={{
        borderBottomWidth: theme.borderWidths.hairline,
        borderBottomColor: theme.border,
        paddingVertical: theme.spacing.sm,
        gap: theme.spacing.xxs,
      }}
    >
      <Text style={[theme.typography.caption, { color: theme.textMuted }]}>
        {label}
      </Text>
      <Text
        style={[
          theme.typography.bodyStrong,
          theme.typography.tabular,
          { color: theme.text },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

export function DetailStatusBanners({
  checkoutLocked,
  isFinal,
  missingFields,
}: {
  checkoutLocked: boolean;
  isFinal: boolean;
  missingFields: string[];
}) {
  const theme = useAppTheme();

  return (
    <>
      {checkoutLocked ? (
        <View
          style={{
            borderRadius: theme.radii.md,
            backgroundColor: theme.redBg,
            padding: theme.spacing.md,
            gap: theme.spacing.xxs,
          }}
        >
          <Text style={[theme.typography.bodyStrong, { color: theme.redText }]}>
            Finalisasi Aunty Dinonaktifkan (Siswa Sudah Check-out)
          </Text>
          <Text style={[theme.typography.body, { color: theme.redText }]}>
            Siswa sudah tercatat pulang hari ini. Pengiriman laporan terlambat
            sekarang ditangani melalui Admin Portal.
          </Text>
        </View>
      ) : null}

      {!isFinal && missingFields.length > 0 ? (
        <View
          style={{
            borderRadius: theme.radii.md,
            backgroundColor: theme.amberBg,
            padding: theme.spacing.md,
            gap: theme.spacing.xxs,
          }}
        >
          <Text
            style={[theme.typography.bodyStrong, { color: theme.amberText }]}
          >
            Kolom Wajib Belum Lengkap Sebelum Finalisasi:
          </Text>
          <Text style={[theme.typography.body, { color: theme.amberText }]}>
            {missingFields.join(", ")}
          </Text>
        </View>
      ) : null}
    </>
  );
}

export function DetailSummaryCard({ report }: { report: DailyReportItem }) {
  const theme = useAppTheme();
  const emosis = report.emosis ?? [];

  return (
    <SectionCard title="Ringkasan Harian">
      <InfoLine label="Mood" value={report.mood || "-"} />

      {emosis.length > 0 ? (
        <View style={{ gap: theme.spacing.xs, paddingVertical: theme.spacing.xs }}>
          <Text style={[theme.typography.caption, { color: theme.textMuted }]}>
            Indikator Emosi
          </Text>
          <View style={[styles.chipRow, { gap: theme.spacing.xs }]}>
            {emosis.map((item) => (
              <StatusPill
                key={item.id}
                label={item.nama_emosi}
                tone="emerald"
              />
            ))}
          </View>
        </View>
      ) : null}

      <InfoLine label="Aktivitas" value={report.activity || "-"} />
      <InfoLine label="Sarapan Pagi" value={report.sarapan_pagi || "-"} />
      <InfoLine label="Makan Siang" value={report.makan_siang || "-"} />
      <InfoLine label="Snack Sore" value={report.snack_sore || "-"} />
      <InfoLine label="Air Putih" value={report.minum_air_putih || "-"} />
      <InfoLine label="Susu" value={report.minum_susu || "-"} />
      <InfoLine
        label="Tidur Siang"
        value={
          report.tidur_siang
            ? `Ya (${report.tidur_siang_durasi || "-"})`
            : "Tidak"
        }
      />
      <InfoLine
        label="BAK / BAB"
        value={`BAK ${report.bak_frekuensi ?? 0}x · BAB ${report.bab_frekuensi ?? 0}x`}
      />
      {report.kebutuhan_besok ? (
        <InfoLine label="Kebutuhan Besok" value={report.kebutuhan_besok} />
      ) : null}
      {report.catatan_khusus ? (
        <InfoLine label="Catatan Khusus" value={report.catatan_khusus} />
      ) : null}
      {report.catatan_insiden ? (
        <InfoLine label="Catatan Insiden" value={report.catatan_insiden} />
      ) : null}
    </SectionCard>
  );
}

export function DetailPhotoCard({ photoUrl }: { photoUrl: string }) {
  const theme = useAppTheme();

  return (
    <SectionCard title="Foto Kegiatan">
      <Image
        source={{ uri: photoUrl }}
        style={{
          width: "100%",
          height: layoutBounds.reportPhotoHeight,
          borderRadius: theme.radii.md,
        }}
        contentFit="cover"
        accessibilityLabel="Foto kegiatan siswa"
      />
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
});
