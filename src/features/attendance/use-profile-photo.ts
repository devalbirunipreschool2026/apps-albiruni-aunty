import * as Haptics from "expo-haptics";
import { useState } from "react";
import { toast } from "sonner-native";
import {
  deleteGuruProfilePhoto,
  uploadGuruProfilePhoto,
} from "@/features/attendance/attendance-api";
import { useAuth } from "@/features/auth/auth-context";
import { pickAndCompressPhoto } from "@/shared/lib/photo-picker";

export function useProfilePhotoUpload() {
  const { refreshProfile } = useAuth();
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoSheetOpen, setPhotoSheetOpen] = useState(false);

  const pickAndUpload = async (fromCamera: boolean) => {
    setUploadingPhoto(true);
    try {
      const result = await pickAndCompressPhoto(fromCamera, {
        filePrefix: "guru-profile",
        maxWidth: 640,
        squareCrop: true,
        permissionReason:
          "Aktifkan izin kamera atau galeri di Pengaturan untuk mengganti foto profil Aunty.",
      });

      if (!result.ok) {
        if (!result.cancelled && result.message) {
          toast.error(result.message);
        }
        return;
      }

      const res = await uploadGuruProfilePhoto(result.asset);
      if (!res.ok) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        toast.error(res.message);
        return;
      }

      await refreshProfile();
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      toast.success("Foto profil Aunty diperbarui.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal mengunggah foto profil."
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const removePhoto = async () => {
    setUploadingPhoto(true);
    const res = await deleteGuruProfilePhoto();
    setUploadingPhoto(false);
    if (!res.ok) {
      toast.error(res.message);
      return;
    }
    await refreshProfile();
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toast.success("Foto profil dihapus.");
  };

  return {
    uploadingPhoto,
    photoSheetOpen,
    openPhotoSheet: () => setPhotoSheetOpen(true),
    closePhotoSheet: () => setPhotoSheetOpen(false),
    pickFromCamera: () => pickAndUpload(true),
    pickFromGallery: () => pickAndUpload(false),
    removePhoto,
  };
}
