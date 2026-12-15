import { useEffect, useRef } from "react";
import type { UseFormReset } from "react-hook-form";
import {
  createDefaultDailyReportValues,
  mapReportToFormValues,
  type DailyReportFormValues,
} from "@/features/daily-report/daily-report-schemas";
import type {
  DailyReportFormOptions,
  DailyReportItem,
} from "@/shared/api/types";

export function useDailyReportFormHydration({
  isEdit,
  options,
  detail,
  reset,
  setPhotoPreviewUrl,
}: {
  isEdit: boolean;
  options: DailyReportFormOptions | undefined;
  detail: DailyReportItem | undefined;
  reset: UseFormReset<DailyReportFormValues>;
  setPhotoPreviewUrl: (url: string | null) => void;
}) {
  const hydratedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!options) {
      return undefined;
    }

    if (isEdit && detail) {
      const key = `edit-${detail.id}-${options.tanggal}`;
      if (hydratedKeyRef.current === key) {
        return undefined;
      }
      hydratedKeyRef.current = key;
      const timer = setTimeout(() => {
        reset(mapReportToFormValues(detail));
        setPhotoPreviewUrl(detail.foto_url);
      }, 0);
      return () => clearTimeout(timer);
    }

    if (!isEdit) {
      const key = `create-${options.tanggal}`;
      if (hydratedKeyRef.current === key) {
        return undefined;
      }
      hydratedKeyRef.current = key;
      const timer = setTimeout(() => {
        reset(createDefaultDailyReportValues(options.tanggal, options));
      }, 0);
      return () => clearTimeout(timer);
    }

    return undefined;
  }, [detail, isEdit, options, reset, setPhotoPreviewUrl]);
}
