import * as LocalAuthentication from "expo-local-authentication";
import { Platform } from "react-native";
import {
  enrollBiometricDevice,
  revokeBiometricDevice,
} from "@/shared/lib/biometric-api";
import {
  clearBiometricSecret,
  getOrCreateDeviceId,
  hasPromptedBiometricOptIn,
  hasStoredBiometricSecret,
  isBiometricLockEnabled,
  markBiometricOptInPrompted,
  saveBiometricSecret,
  setBiometricLockEnabled,
} from "@/shared/lib/biometric-storage";

export {
  getOrCreateDeviceId,
  hasPromptedBiometricOptIn,
  hasStoredBiometricSecret,
  isBiometricLockEnabled,
  markBiometricOptInPrompted,
};

export interface BiometricCapability {
  available: boolean;
  hasHardware: boolean;
  isEnrolled: boolean;
  label: string;
}

export async function getBiometricCapability(): Promise<BiometricCapability> {
  if (Platform.OS === "web") {
    return {
      available: false,
      hasHardware: false,
      isEnrolled: false,
      label: "Biometrik",
    };
  }

  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = hasHardware
      ? await LocalAuthentication.isEnrolledAsync()
      : false;
    const types = hasHardware
      ? await LocalAuthentication.supportedAuthenticationTypesAsync()
      : [];

    const hasFace = types.includes(
      LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION
    );
    const hasFinger = types.includes(
      LocalAuthentication.AuthenticationType.FINGERPRINT
    );

    const label =
      hasFace && hasFinger
        ? "Sidik Jari / Face ID"
        : hasFace
          ? "Face ID"
          : hasFinger
            ? "Sidik Jari"
            : "Biometrik";

    return {
      available: hasHardware && isEnrolled,
      hasHardware,
      isEnrolled,
      label,
    };
  } catch {
    return {
      available: false,
      hasHardware: false,
      isEnrolled: false,
      label: "Biometrik",
    };
  }
}

export async function authenticateWithBiometrics(
  promptMessage: string
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (Platform.OS === "web") {
    return {
      ok: false,
      message: "Autentikasi biometrik hanya tersedia di perangkat mobile.",
    };
  }

  try {
    const capability = await getBiometricCapability();
    if (!capability.hasHardware) {
      return {
        ok: false,
        message: "Perangkat ini tidak memiliki sensor sidik jari atau Face ID.",
      };
    }
    if (!capability.isEnrolled) {
      return {
        ok: false,
        message:
          "Belum ada sidik jari atau Face ID yang terdaftar di pengaturan perangkat.",
      };
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      promptSubtitle: "Al-Biruni Aunty",
      fallbackLabel: "Gunakan Sandi Perangkat",
      cancelLabel: "Batal",
      biometricsSecurityLevel: "strong",
      disableDeviceFallback: false,
    });

    if (result.success) {
      return { ok: true };
    }

    if (result.error === "user_cancel" || result.error === "app_cancel") {
      return { ok: false, message: "Verifikasi biometrik dibatalkan." };
    }

    return {
      ok: false,
      message: "Verifikasi biometrik gagal. Silakan coba lagi.",
    };
  } catch {
    return {
      ok: false,
      message: "Tidak dapat memulai autentikasi biometrik.",
    };
  }
}

export async function enableBiometricLock(): Promise<
  { ok: true } | { ok: false; message: string }
> {
  const authResult = await authenticateWithBiometrics(
    "Aktifkan kunci Sidik Jari / Face ID untuk Al-Biruni Aunty"
  );
  if (!authResult.ok) {
    return authResult;
  }

  await setBiometricLockEnabled(true);
  await markBiometricOptInPrompted();

  try {
    const deviceId = await getOrCreateDeviceId();
    const res = await enrollBiometricDevice(deviceId);
    if (res.ok && res.data.biometric_token) {
      await saveBiometricSecret(res.data.biometric_token);
    }
  } catch {
    return { ok: true };
  }

  return { ok: true };
}

export async function disableBiometricLock(
  requireVerification = true
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (requireVerification) {
    const capability = await getBiometricCapability();
    if (capability.available) {
      const authResult = await authenticateWithBiometrics(
        "Konfirmasi untuk menonaktifkan kunci biometrik"
      );
      if (!authResult.ok) {
        return authResult;
      }
    }
  }

  await setBiometricLockEnabled(false);
  await clearBiometricSecret();

  try {
    const deviceId = await getOrCreateDeviceId();
    await revokeBiometricDevice(deviceId);
  } catch {
    return { ok: true };
  }

  return { ok: true };
}
