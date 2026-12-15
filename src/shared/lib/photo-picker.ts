import * as ImagePicker from "expo-image-picker";
import { Alert, Linking } from "react-native";
import {
  compressImageForUpload,
  MAX_COMPRESSED_UPLOAD_BYTES,
  MAX_RAW_PICK_BYTES,
  type CompressedImageAsset,
} from "@/shared/lib/image-compressor";

export interface PhotoPickOptions {
  filePrefix: string;
  maxWidth?: number;
  maxBytes?: number;
  squareCrop?: boolean;
  permissionReason: string;
}

export type PhotoPickResult =
  | { ok: true; asset: CompressedImageAsset }
  | { ok: false; cancelled?: boolean; message?: string };

export async function pickAndCompressPhoto(
  fromCamera: boolean,
  options: PhotoPickOptions
): Promise<PhotoPickResult> {
  const permission = fromCamera
    ? await ImagePicker.requestCameraPermissionsAsync()
    : await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    if (!permission.canAskAgain) {
      Alert.alert("Izin Diperlukan", options.permissionReason, [
        { text: "Batal", style: "cancel" },
        { text: "Buka Pengaturan", onPress: () => void Linking.openSettings() },
      ]);
    } else {
      Alert.alert("Izin Diperlukan", options.permissionReason);
    }
    return { ok: false, cancelled: true };
  }

  const pickerOptions: ImagePicker.ImagePickerOptions = {
    mediaTypes: ["images"],
    quality: 0.8,
    exif: false,
    allowsEditing: Boolean(options.squareCrop),
    aspect: options.squareCrop ? [1, 1] : undefined,
  };

  const pickerRes = fromCamera
    ? await ImagePicker.launchCameraAsync(pickerOptions)
    : await ImagePicker.launchImageLibraryAsync(pickerOptions);

  if (pickerRes.canceled || !pickerRes.assets.length) {
    return { ok: false, cancelled: true };
  }

  const picked = pickerRes.assets[0];
  if (picked.fileSize && picked.fileSize > MAX_RAW_PICK_BYTES) {
    return {
      ok: false,
      message:
        "Ukuran file asli terlalu besar (maksimal 30 MB). Pilih foto dengan resolusi lebih kecil.",
    };
  }

  const compressed = await compressImageForUpload(picked.uri, {
    filePrefix: options.filePrefix,
    maxWidth: options.maxWidth ?? 1200,
    maxBytes: options.maxBytes ?? MAX_COMPRESSED_UPLOAD_BYTES,
    sourceWidth: picked.width,
  });

  return { ok: true, asset: compressed };
}
