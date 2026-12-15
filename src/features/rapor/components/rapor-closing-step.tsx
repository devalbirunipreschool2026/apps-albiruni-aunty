import { Sparkles } from "lucide-react-native";
import { Controller, type Control } from "react-hook-form";
import type { RaporFormValues } from "@/features/rapor/rapor-schemas";
import { AppButton } from "@/shared/ui/app-button";
import { AppInput } from "@/shared/ui/app-input";
import { SectionCard } from "@/shared/ui/section-card";
import { useAppTheme } from "@/shared/ui/theme";

interface RaporClosingStepProps {
  control: Control<RaporFormValues>;
  onApplyTemplates: () => void;
}

export function RaporClosingStep({
  control,
  onApplyTemplates,
}: RaporClosingStepProps) {
  const theme = useAppTheme();

  return (
    <SectionCard title="4. Catatan Penutup Rapor" tone="rose">
      <AppButton
        label="Isi Otomatis dari Template Kelas"
        variant="outline"
        pill
        icon={<Sparkles size={theme.iconSize.sm} color={theme.primary} />}
        onPress={onApplyTemplates}
      />

      <Controller
        control={control}
        name="penutup_umum"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Penutup Umum"
            value={value}
            onChangeText={onChange}
            multiline
          />
        )}
      />

      <Controller
        control={control}
        name="penutup_motivasi_orangtua"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Motivasi Orang Tua"
            value={value}
            onChangeText={onChange}
            multiline
          />
        )}
      />

      <Controller
        control={control}
        name="penutup_penguatan_positif"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Penguatan Positif"
            value={value}
            onChangeText={onChange}
            multiline
          />
        )}
      />
    </SectionCard>
  );
}
