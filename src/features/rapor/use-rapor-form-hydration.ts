import { useEffect, useRef } from "react";
import type { UseFormReset } from "react-hook-form";
import {
  createDefaultRaporFormValues,
  mapRaporToFormValues,
  type RaporFormValues,
} from "@/features/rapor/rapor-schemas";
import type { RaporFormOptions, RaporItem } from "@/shared/api/types";

export function useRaporFormHydration({
  isEdit,
  options,
  detail,
  reset,
}: {
  isEdit: boolean;
  options: RaporFormOptions | undefined;
  detail: RaporItem | undefined;
  reset: UseFormReset<RaporFormValues>;
}) {
  const hydratedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!options) {
      return undefined;
    }

    if (isEdit && detail) {
      const key = `edit-${detail.id}`;
      if (hydratedKeyRef.current === key) {
        return undefined;
      }
      hydratedKeyRef.current = key;
      const timer = setTimeout(() => {
        reset(mapRaporToFormValues(detail, options));
      }, 0);
      return () => clearTimeout(timer);
    }

    if (!isEdit) {
      const key = "create";
      if (hydratedKeyRef.current === key) {
        return undefined;
      }
      hydratedKeyRef.current = key;
      const timer = setTimeout(() => {
        reset(createDefaultRaporFormValues(options));
      }, 0);
      return () => clearTimeout(timer);
    }

    return undefined;
  }, [detail, isEdit, options, reset]);
}
