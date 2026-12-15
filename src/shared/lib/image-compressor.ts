import { File } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { Platform } from "react-native";

export interface CompressedImageAsset {
  uri: string;
  name: string;
  type: string;
  sizeBytes?: number;
}

export interface CompressImageOptions {
  filePrefix?: string;
  maxWidth?: number;
  maxBytes?: number;
  sourceWidth?: number;
}

export const MAX_RAW_PICK_BYTES = 30 * 1024 * 1024;
export const MAX_COMPRESSED_UPLOAD_BYTES = 1800000;

function readCompressedSize(uri: string): number {
  if (Platform.OS === "web") {
    return 0;
  }
  try {
    const file = new File(uri);
    return file.exists ? file.size : 0;
  } catch {
    return 0;
  }
}

async function renderAndSaveJpeg(
  sourceUri: string,
  targetWidth: number | null,
  quality: number
): Promise<{ uri: string; sizeBytes: number }> {
  const context = ImageManipulator.manipulate(sourceUri);
  if (targetWidth !== null) {
    context.resize({ width: targetWidth });
  }
  const rendered = await context.renderAsync();
  const saved = await rendered.saveAsync({
    format: SaveFormat.JPEG,
    compress: quality,
  });
  return {
    uri: saved.uri,
    sizeBytes: readCompressedSize(saved.uri),
  };
}

export async function compressImageForUpload(
  sourceUri: string,
  prefixOrOptions: string | CompressImageOptions = "foto"
): Promise<CompressedImageAsset> {
  const opts: CompressImageOptions =
    typeof prefixOrOptions === "string"
      ? { filePrefix: prefixOrOptions }
      : prefixOrOptions;

  const filePrefix = opts.filePrefix ?? "foto";
  const maxWidth = opts.maxWidth ?? 1200;
  const maxBytes = opts.maxBytes ?? MAX_COMPRESSED_UPLOAD_BYTES;
  const shouldResizeFirst = !opts.sourceWidth || opts.sourceWidth > maxWidth;

  let result = await renderAndSaveJpeg(
    sourceUri,
    shouldResizeFirst ? maxWidth : null,
    0.72
  );

  if (result.sizeBytes > maxBytes) {
    const fallbackWidth = Math.round(maxWidth * 0.72);
    result = await renderAndSaveJpeg(result.uri, fallbackWidth, 0.52);
  }

  if (result.sizeBytes > maxBytes) {
    throw new Error(
      "Ukuran foto masih melebihi batas maksimal 2 MB setelah dikompres. Pilih foto lain."
    );
  }

  return {
    uri: result.uri,
    name: `${filePrefix}-${Date.now()}.jpg`,
    type: "image/jpeg",
    sizeBytes: result.sizeBytes,
  };
}
