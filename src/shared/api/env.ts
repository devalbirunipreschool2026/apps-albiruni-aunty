import { z } from "zod";

const urlSchema = z.string().trim().url();

function requireEnvUrl(rawValue: string | undefined, varName: string): string {
  const parsed = urlSchema.safeParse(rawValue);
  if (!parsed.success) {
    throw new Error(
      `Konfigurasi ${varName} pada .env atau .env.production belum diatur atau tidak valid.`
    );
  }
  return parsed.data.replace(/\/$/, "");
}

export function getApiBaseUrl(): string {
  return requireEnvUrl(
    process.env.EXPO_PUBLIC_API_BASE_URL,
    "EXPO_PUBLIC_API_BASE_URL"
  );
}

export function getS3MediaBaseUrl(): string {
  return requireEnvUrl(
    process.env.EXPO_PUBLIC_S3_MEDIA_BASE_URL,
    "EXPO_PUBLIC_S3_MEDIA_BASE_URL"
  );
}
