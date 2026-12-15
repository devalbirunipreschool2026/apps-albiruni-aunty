import { Image } from "expo-image";
import { Camera, Image as ImageIcon } from "lucide-react-native";
import { Controller, type Control } from "react-hook-form";
import { StyleSheet, View } from "react-native";
import type { DailyReportFormValues } from "@/features/daily-report/daily-report-schemas";
import { AppButton } from "@/shared/ui/app-button";
import { AppInput } from "@/shared/ui/app-input";
import { SectionCard } from "@/shared/ui/section-card";
import { useAppTheme } from "@/shared/ui/theme";
import { layoutBounds } from "@/shared/ui/tokens";

interface ReportPhotoNotesSectionProps {
  control: Control<DailyReportFormValues>;
  photoPreviewUrl: string | null;
  processingPhoto: boolean;
  onPickCamera: () => void;
  onPickGallery: () => void;
}

export function ReportPhotoNotesSection({
  control,
  photoPreviewUrl,
  processingPhoto,
  onPickCamera,
  onPickGallery,
}: ReportPhotoNotesSectionProps) {
  const theme = useAppTheme();

  return (
    <SectionCard title="Foto Kegiatan & Catatan">
      {photoPreviewUrl ? (
        <Image
          source={{ uri: photoPreviewUrl }}
          style={{
            width: "100%",
            height: layoutBounds.reportPhotoHeight,
            borderRadius: theme.radii.md,
          }}
          contentFit="cover"
          accessibilityLabel="Pratinjau foto kegiatan siswa"
        />
      ) : null}

      <View style={[styles.photoActions, { gap: theme.spacing.sm }]}>
        <AppButton
          label="Kamera"
          variant="outline"
          pill
          loading={processingPhoto}
          icon={<Camera size={theme.iconSize.sm} color={theme.text} />}
          onPress={onPickCamera}
          style={styles.flexOne}
        />
        <AppButton
          label="Galeri"
          variant="outline"
          pill
          loading={processingPhoto}
          icon={<ImageIcon size={theme.iconSize.sm} color={theme.text} />}
          onPress={onPickGallery}
          style={styles.flexOne}
        />
      </View>

      <Controller
        control={control}
        name="kebutuhan_besok"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Kebutuhan Besok"
            value={value}
            onChangeText={onChange}
            placeholder="Contoh: Baju ganti dan popok"
          />
        )}
      />

      <Controller
        control={control}
        name="catatan_khusus"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Catatan Khusus"
            value={value}
            onChangeText={onChange}
            multiline
          />
        )}
      />

      <Controller
        control={control}
        name="catatan_insiden"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Catatan Insiden (Opsional)"
            value={value}
            onChangeText={onChange}
            multiline
          />
        )}
      />
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  photoActions: {
    flexDirection: "row",
  },
  flexOne: {
    flex: 1,
  },
});
