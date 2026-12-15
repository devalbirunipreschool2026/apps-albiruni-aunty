import * as Haptics from "expo-haptics";
import { useState } from "react";
import { toast } from "sonner-native";
import type { CompressedImageAsset } from "@/shared/lib/image-compressor";
import { pickAndCompressPhoto } from "@/shared/lib/photo-picker";

export function useReportPhoto() {
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [compressedPhoto, setCompressedPhoto] =
    useState<CompressedImageAsset | null>(null);
  const [processingPhoto, setProcessingPhoto] = useState(false);

  const pickPhoto = async (fromCamera: boolean) => {
    setProcessingPhoto(true);
    try {
      const result = await pickAndCompressPhoto(fromCamera, {
        filePrefix: "daily-report",
        maxWidth: 1200,
        permissionReason:
          "Aktifkan izin kamera atau galeri di Pengaturan untuk mengunggah foto kegiatan siswa.",
      });

      if (!result.ok) {
        if (!result.cancelled && result.message) {
          await Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Error
          );
          toast.error(result.message);
        }
        return;
      }

      setCompressedPhoto(result.asset);
      setPhotoPreviewUrl(result.asset.uri);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      toast.success("Foto kegiatan siap diunggah.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Tidak dapat memproses foto kegiatan."
      );
    } finally {
      setProcessingPhoto(false);
    }
  };

  return {
    photoPreviewUrl,
    setPhotoPreviewUrl,
    compressedPhoto,
    processingPhoto,
    pickPhoto,
  };
}
