import { Platform } from "react-native";
import type { AuthUser } from "@/shared/api/types";
import { loginBiometricDevice } from "@/shared/lib/biometric-api";
import {
  clearBiometricSecret,
  getOrCreateDeviceId,
  hasStoredBiometricSecret,
  readBiometricSecret,
  saveBiometricSecret,
  setBiometricLockEnabled,
} from "@/shared/lib/biometric-storage";
import { getBiometricCapability } from "@/shared/lib/biometrics";
import { saveAuthToken } from "@/shared/storage/token-storage";

export type BiometricSignInResult =
  | { ok: true; user: AuthUser }
  | {
      ok: false;
      message: string;
      revoked?: boolean;
      mustResetPassword?: boolean;
      email?: string;
    };

export async function loginWithBiometrics(): Promise<BiometricSignInResult> {
  if (Platform.OS === "web") {
    return {
      ok: false,
      message: "Login biometrik hanya tersedia di perangkat mobile.",
    };
  }

  const capability = await getBiometricCapability();
  if (!capability.available || !(await hasStoredBiometricSecret())) {
    return {
      ok: false,
      message:
        "Login biometrik belum aktif pada perangkat ini. Masuk dengan kata sandi.",
    };
  }

  const secret = await readBiometricSecret();
  if (!secret) {
    return {
      ok: false,
      message: "Verifikasi biometrik dibatalkan atau gagal.",
    };
  }

  const deviceId = await getOrCreateDeviceId();
  const res = await loginBiometricDevice(deviceId, secret);
  if (!res.ok) {
    if (res.code === "MUST_RESET_PASSWORD") {
      return {
        ok: false,
        mustResetPassword: true,
        email: res.email,
        message: res.message,
      };
    }

    if (
      res.code === "BIOMETRIC_REVOKED" ||
      res.code === "BIOMETRIC_INVALID" ||
      res.status === 401 ||
      res.status === 403
    ) {
      await setBiometricLockEnabled(false);
      await clearBiometricSecret();
      return {
        ok: false,
        revoked: true,
        message:
          res.message ||
          "Akses biometrik telah dicabut. Silakan masuk dengan kata sandi.",
      };
    }

    return { ok: false, message: res.message };
  }

  await saveAuthToken(res.data.token);
  if (res.data.biometric_token) {
    await saveBiometricSecret(res.data.biometric_token);
  }
  return { ok: true, user: res.data.user };
}
