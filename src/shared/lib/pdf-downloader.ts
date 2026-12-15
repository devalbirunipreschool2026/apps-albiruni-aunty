import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { getApiBaseUrl } from "@/shared/api/env";
import { readAuthToken } from "@/shared/storage/token-storage";

export async function downloadAndShareRaporPdf(
  endpointPath: string,
  fileName: string
): Promise<{ ok: true } | { ok: false; message: string }> {
  const token = await readAuthToken();
  if (!token) {
    return { ok: false, message: "Sesi login tidak ditemukan." };
  }

  const baseUrl = getApiBaseUrl();
  const normalized = endpointPath.startsWith("/")
    ? endpointPath
    : `/${endpointPath}`;
  const url = `${baseUrl}${normalized}`;

  try {
    const targetFile = new File(Paths.cache, fileName);
    if (targetFile.exists) {
      targetFile.delete();
    }

    const downloaded = await File.downloadFileAsync(url, targetFile, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/pdf",
      },
    });

    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      return {
        ok: false,
        message: "Perangkat tidak mendukung fitur buka atau bagikan PDF.",
      };
    }

    await Sharing.shareAsync(downloaded.uri, {
      mimeType: "application/pdf",
      dialogTitle: "Simpan atau Bagikan Rapor PDF",
    });

    return { ok: true };
  } catch {
    return {
      ok: false,
      message: "Gagal mengunduh file PDF rapor.",
    };
  }
}
