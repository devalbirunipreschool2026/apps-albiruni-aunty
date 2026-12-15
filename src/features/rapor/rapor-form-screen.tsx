import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Text, View } from "react-native";
import { toast } from "sonner-native";
import { RaporClosingStep } from "@/features/rapor/components/rapor-closing-step";
import { RaporDevelopmentStep } from "@/features/rapor/components/rapor-development-step";
import { RaporGrowthStep } from "@/features/rapor/components/rapor-growth-step";
import { RaporIdentityStep } from "@/features/rapor/components/rapor-identity-step";
import {
  RaporStepFooter,
  RaporStepStrip,
} from "@/features/rapor/components/rapor-step-controls";
import { RaporStudentPickerSheet } from "@/features/rapor/components/rapor-student-picker-sheet";
import {
  buildRaporPayload,
  createDefaultRaporFormValues,
  raporFormSchema,
  resolveClosingTemplates,
  type RaporFormValues,
} from "@/features/rapor/rapor-schemas";
import { useRaporFormHydration } from "@/features/rapor/use-rapor-form-hydration";
import {
  useRaporDetailQuery,
  useRaporFormOptionsQuery,
  useRaporMutations,
} from "@/features/rapor/use-rapors";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { StateCard } from "@/shared/ui/state-card";
import { useAppTheme } from "@/shared/ui/theme";
import { SCREEN_TOURS } from "@/shared/ui/tour/screen-tours";
import { useScreenTour } from "@/shared/ui/tour/tour-context";
import { TourTarget } from "@/shared/ui/tour/tour-target";

interface RaporFormScreenProps {
  raporId?: number;
}

export function RaporFormScreen({ raporId }: RaporFormScreenProps) {
  const router = useRouter();
  const theme = useAppTheme();
  const isEdit = typeof raporId === "number" && raporId > 0;

  const [stepIndex, setStepIndex] = useState(0);
  const [studentSheetOpen, setStudentSheetOpen] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<RaporFormValues>({
    resolver: zodResolver(raporFormSchema),
    defaultValues: createDefaultRaporFormValues(),
  });

  const watchedSiswaId = useWatch({ control, name: "siswa_id" }) ?? 0;
  const watchedSemester = useWatch({ control, name: "semester" }) ?? 1;

  const optionsQuery = useRaporFormOptionsQuery();
  const detailQuery = useRaporDetailQuery(raporId ?? 0);
  const { saveRaporMutation } = useRaporMutations();

  useScreenTour({
    screenKey: "rapor-form",
    steps: SCREEN_TOURS.raporForm,
    enabled: Boolean(optionsQuery.data),
  });

  useRaporFormHydration({
    isEdit,
    options: optionsQuery.data,
    detail: detailQuery.data,
    reset,
  });

  const validateCurrentStep = async (targetIndex: number): Promise<boolean> => {
    if (targetIndex === 0) {
      return trigger(["siswa_id", "guru_kelas", "tahun_ajaran"]);
    }
    if (targetIndex === 1) {
      return trigger(["pertumbuhan"]);
    }
    if (targetIndex === 2) {
      return trigger(["perkembangan"]);
    }
    return true;
  };

  const handleGoStep = async (nextIndex: number) => {
    if (nextIndex > stepIndex) {
      const valid = await validateCurrentStep(stepIndex);
      if (!valid) {
        toast.error("Periksa kembali kolom yang masih belum valid.");
        return;
      }
    }
    setStepIndex(nextIndex);
  };

  const handleApplyClosing = () => {
    if (!optionsQuery.data || !watchedSiswaId) {
      return;
    }
    const templates = resolveClosingTemplates(
      optionsQuery.data,
      watchedSiswaId
    );
    const closingKeys = [
      "penutup_umum",
      "penutup_motivasi_orangtua",
      "penutup_penguatan_positif",
    ] as const;
    for (const key of closingKeys) {
      const value = templates[key];
      if (value) {
        setValue(key, value, { shouldDirty: true });
      }
    }
    toast.success("Template penutup kelas diterapkan.");
  };

  const onSubmit = async (values: RaporFormValues) => {
    try {
      const payload = buildRaporPayload(values, isEdit);
      const saved = await saveRaporMutation.mutateAsync({
        raporId: isEdit ? raporId : undefined,
        payload,
      });
      router.replace(`/rapor/${saved.id}`);
    } catch {
      return;
    }
  };

  if (optionsQuery.isPending || (isEdit && detailQuery.isPending)) {
    return (
      <ScreenShell hasNativeHeader>
        <StateCard variant="loading" title="Menyiapkan formulir rapor..." />
      </ScreenShell>
    );
  }

  if (optionsQuery.isError || detailQuery.isError || !optionsQuery.data) {
    const err = optionsQuery.error ?? detailQuery.error;
    return (
      <ScreenShell hasNativeHeader>
        <StateCard
          variant="error"
          title="Gagal memuat opsi rapor"
          description={
            err instanceof Error ? err.message : "Terjadi kesalahan jaringan."
          }
          actionLabel="Muat Ulang"
          onAction={() => {
            void optionsQuery.refetch();
            if (isEdit) {
              void detailQuery.refetch();
            }
          }}
        />
      </ScreenShell>
    );
  }

  const options = optionsQuery.data;

  return (
    <ScreenShell hasNativeHeader>
      {!options.rapor_aktif && !isEdit ? (
        <View
          style={{
            borderRadius: theme.radii.md,
            backgroundColor: theme.amberBg,
            padding: theme.spacing.md,
          }}
        >
          <Text style={[theme.typography.label, { color: theme.amberText }]}>
            Periode rapor saat ini sedang nonaktif di pengaturan Admin, namun
            Aunty tetap dapat menyiapkan draft.
          </Text>
        </View>
      ) : null}

      <TourTarget screenKey="rapor-form" stepId="stepper">
        <RaporStepStrip
          stepIndex={stepIndex}
          onSelectStep={(idx) => void handleGoStep(idx)}
        />
      </TourTarget>

      <TourTarget screenKey="rapor-form" stepId="step-body">
        {stepIndex === 0 ? (
          <RaporIdentityStep
            control={control}
            errors={errors}
            students={options.siswa_list}
            selectedSiswaId={watchedSiswaId}
            semester={watchedSemester}
            isEdit={isEdit}
            onOpenStudentPicker={() => setStudentSheetOpen(true)}
          />
        ) : stepIndex === 1 ? (
          <RaporGrowthStep control={control} errors={errors} />
        ) : stepIndex === 2 ? (
          <RaporDevelopmentStep
            control={control}
            setValue={setValue}
            options={options}
            siswaId={watchedSiswaId}
          />
        ) : (
          <RaporClosingStep
            control={control}
            onApplyTemplates={handleApplyClosing}
          />
        )}
      </TourTarget>

      <TourTarget screenKey="rapor-form" stepId="footer">
        <RaporStepFooter
          stepIndex={stepIndex}
          isEdit={isEdit}
          saving={saveRaporMutation.isPending}
          onPrev={() => setStepIndex((s) => Math.max(0, s - 1))}
          onNext={() => void handleGoStep(stepIndex + 1)}
          onSave={() => void handleSubmit(onSubmit)()}
        />
      </TourTarget>

      <RaporStudentPickerSheet
        visible={studentSheetOpen}
        students={options.siswa_list}
        selectedId={watchedSiswaId}
        onClose={() => setStudentSheetOpen(false)}
        onSelect={(siswaId) =>
          setValue("siswa_id", siswaId, {
            shouldDirty: true,
            shouldValidate: true,
          })
        }
      />
    </ScreenShell>
  );
}
