import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ReportCompletionBanner } from "@/features/daily-report/components/report-completion-banner";
import { ReportEmotionActivitySection } from "@/features/daily-report/components/report-emotion-activity-section";
import { ReportNutritionRestSection } from "@/features/daily-report/components/report-nutrition-rest-section";
import { ReportPhotoNotesSection } from "@/features/daily-report/components/report-photo-notes-section";
import { ReportStudentDateSection } from "@/features/daily-report/components/report-student-date-section";
import { StudentPickerSheet } from "@/features/daily-report/components/student-picker-sheet";
import {
  computeCompletionProgress,
  createDefaultDailyReportValues,
  dailyReportSchema,
  type DailyReportFormValues,
} from "@/features/daily-report/daily-report-schemas";
import { useDailyReportFormHydration } from "@/features/daily-report/use-daily-report-form-hydration";
import {
  useDailyReportDetailQuery,
  useDailyReportFormOptionsQuery,
  useDailyReportMutations,
} from "@/features/daily-report/use-daily-reports";
import { useReportPhoto } from "@/features/daily-report/use-report-photo";
import { getLocalIsoDate } from "@/shared/lib/date-utils";
import { AppButton } from "@/shared/ui/app-button";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { StateCard } from "@/shared/ui/state-card";
import { SCREEN_TOURS } from "@/shared/ui/tour/screen-tours";
import { useScreenTour } from "@/shared/ui/tour/tour-context";
import { TourTarget } from "@/shared/ui/tour/tour-target";

interface DailyReportFormScreenProps {
  reportId?: number;
}

export function DailyReportFormScreen({
  reportId,
}: DailyReportFormScreenProps) {
  const router = useRouter();
  const isEdit = typeof reportId === "number" && reportId > 0;
  const todayIso = getLocalIsoDate();
  const [studentSheetOpen, setStudentSheetOpen] = useState(false);

  const {
    photoPreviewUrl,
    setPhotoPreviewUrl,
    compressedPhoto,
    processingPhoto,
    pickPhoto,
  } = useReportPhoto();

  const defaultFormValues = createDefaultDailyReportValues(todayIso);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<DailyReportFormValues>({
    resolver: zodResolver(dailyReportSchema),
    defaultValues: defaultFormValues,
  });

  const watched = useWatch({ control, defaultValue: defaultFormValues });
  const activeDate =
    typeof watched.tanggal === "string" ? watched.tanggal : todayIso;

  const detailQuery = useDailyReportDetailQuery(reportId ?? 0);
  const optionsDate =
    isEdit && detailQuery.data ? detailQuery.data.tanggal : activeDate;
  const optionsQuery = useDailyReportFormOptionsQuery(
    optionsDate,
    reportId,
    !isEdit || Boolean(detailQuery.data)
  );
  const { saveReportMutation } = useDailyReportMutations();

  useScreenTour({
    screenKey: "daily-report-form",
    steps: SCREEN_TOURS.dailyReportForm,
    enabled: Boolean(optionsQuery.data),
  });

  useDailyReportFormHydration({
    isEdit,
    options: optionsQuery.data,
    detail: detailQuery.data,
    reset,
    setPhotoPreviewUrl,
  });

  const onSubmit = async (values: DailyReportFormValues) => {
    try {
      const saved = await saveReportMutation.mutateAsync({
        reportId: isEdit ? reportId : undefined,
        payload: {
          ...values,
          bak_frekuensi: Number.parseInt(values.bak_frekuensi, 10) || 0,
          bab_frekuensi: Number.parseInt(values.bab_frekuensi, 10) || 0,
          foto_kegiatan: compressedPhoto,
        },
      });
      router.replace(`/daily-report/${saved.id}`);
    } catch {
      return;
    }
  };

  if ((isEdit && detailQuery.isPending) || optionsQuery.isPending) {
    return (
      <ScreenShell hasNativeHeader>
        <StateCard
          variant="loading"
          title="Menyiapkan formulir laporan..."
          description="Mengambil daftar siswa hadir dan menu kelas hari ini."
        />
      </ScreenShell>
    );
  }

  if (detailQuery.isError || optionsQuery.isError || !optionsQuery.data) {
    const err = detailQuery.error ?? optionsQuery.error;
    return (
      <ScreenShell hasNativeHeader>
        <StateCard
          variant="error"
          title="Gagal memuat opsi formulir"
          description={
            err instanceof Error ? err.message : "Terjadi kesalahan jaringan."
          }
          actionLabel="Muat Ulang"
          onAction={() => {
            if (isEdit) {
              void detailQuery.refetch();
            }
            void optionsQuery.refetch();
          }}
        />
      </ScreenShell>
    );
  }

  const options = optionsQuery.data;
  const students = Array.isArray(options.siswa_list) ? options.siswa_list : [];
  const emosis = Array.isArray(options.emosis) ? options.emosis : [];
  const kegiatanHarian = Array.isArray(options.kegiatan_harian)
    ? options.kegiatan_harian
    : [];
  const progress = computeCompletionProgress(
    watched,
    Boolean(photoPreviewUrl)
  );
  const selectedEmosis = Array.isArray(watched.emosi_ids)
    ? watched.emosi_ids
    : [];

  const handleToggleEmosi = (id: number) => {
    const nextIds = selectedEmosis.includes(id)
      ? selectedEmosis.filter((item) => item !== id)
      : [...selectedEmosis, id];
    setValue("emosi_ids", nextIds, { shouldDirty: true });
  };

  return (
    <ScreenShell hasNativeHeader>
      <TourTarget screenKey="daily-report-form" stepId="progress">
        <ReportCompletionBanner
          completed={progress.completed}
          total={progress.total}
          percent={progress.percent}
        />
      </TourTarget>

      <TourTarget screenKey="daily-report-form" stepId="student">
        <ReportStudentDateSection
          control={control}
          errors={errors}
          students={students}
          selectedSiswaId={watched.siswa_id ?? 0}
          tanggal={options.tanggal}
          isEdit={isEdit}
          onOpenStudentPicker={() => setStudentSheetOpen(true)}
        />
      </TourTarget>

      <ReportEmotionActivitySection
        control={control}
        emosis={emosis}
        selectedEmosiIds={selectedEmosis}
        kegiatanHarian={kegiatanHarian}
        activityValue={typeof watched.activity === "string" ? watched.activity : ""}
        onToggleEmosi={handleToggleEmosi}
        onAppendActivity={(next) =>
          setValue("activity", next, { shouldDirty: true })
        }
      />

      <ReportNutritionRestSection
        control={control}
        tidurSiang={Boolean(watched.tidur_siang)}
      />

      <ReportPhotoNotesSection
        control={control}
        photoPreviewUrl={photoPreviewUrl}
        processingPhoto={processingPhoto}
        onPickCamera={() => void pickPhoto(true)}
        onPickGallery={() => void pickPhoto(false)}
      />

      <TourTarget screenKey="daily-report-form" stepId="submit">
        <AppButton
          label={isEdit ? "Simpan Perubahan Draft" : "Simpan sebagai Draft"}
          variant="primary"
          pill
          elevated
          loading={saveReportMutation.isPending}
          disabled={processingPhoto}
          onPress={() => void handleSubmit(onSubmit)()}
        />
      </TourTarget>

      <StudentPickerSheet
        visible={studentSheetOpen}
        students={students}
        selectedId={watched.siswa_id ?? 0}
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
