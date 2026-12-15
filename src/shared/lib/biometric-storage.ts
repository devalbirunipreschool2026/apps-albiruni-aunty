import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const BIOMETRIC_ENABLED_KEY = "albiruni_biometric_enabled";
const BIOMETRIC_PROMPTED_KEY = "albiruni_biometric_prompted";
const DEVICE_ID_KEY = "albiruni_device_uuid";
const BIOMETRIC_TOKEN_KEY = "albiruni_biometric_secret";
const BIOMETRIC_TOKEN_PRESENT_KEY = "albiruni_biometric_secret_present";

async function readLocalValue(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    try {
      return typeof localStorage !== "undefined"
        ? localStorage.getItem(key)
        : null;
    } catch {
      return null;
    }
  }
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function saveLocalValue(key: string, value: string): Promise<void> {
  if (Platform.OS === "web") {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(key, value);
      }
    } catch {
      return;
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function deleteLocalValue(key: string): Promise<void> {
  if (Platform.OS === "web") {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(key);
      }
    } catch {
      return;
    }
    return;
  }
  try {
    await SecureStore.deleteItemAsync(key);
  } catch {
    return;
  }
}

export async function getOrCreateDeviceId(): Promise<string> {
  const existing = await readLocalValue(DEVICE_ID_KEY);
  if (existing) {
    return existing;
  }
  const generated = Crypto.randomUUID();
  await saveLocalValue(DEVICE_ID_KEY, generated);
  return generated;
}

export async function isBiometricLockEnabled(): Promise<boolean> {
  const raw = await readLocalValue(BIOMETRIC_ENABLED_KEY);
  return raw === "1";
}

export async function setBiometricLockEnabled(enabled: boolean): Promise<void> {
  await saveLocalValue(BIOMETRIC_ENABLED_KEY, enabled ? "1" : "0");
}

export async function hasPromptedBiometricOptIn(): Promise<boolean> {
  const raw = await readLocalValue(BIOMETRIC_PROMPTED_KEY);
  return raw === "1";
}

export async function markBiometricOptInPrompted(): Promise<void> {
  await saveLocalValue(BIOMETRIC_PROMPTED_KEY, "1");
}

export async function hasStoredBiometricSecret(): Promise<boolean> {
  if (Platform.OS === "web") {
    return false;
  }
  const flag = await readLocalValue(BIOMETRIC_TOKEN_PRESENT_KEY);
  return flag === "1";
}

export async function saveBiometricSecret(secret: string): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }
  await SecureStore.setItemAsync(BIOMETRIC_TOKEN_KEY, secret, {
    requireAuthentication: true,
    authenticationPrompt: "Verifikasi biometrik untuk akun Aunty",
  });
  await saveLocalValue(BIOMETRIC_TOKEN_PRESENT_KEY, "1");
}

export async function readBiometricSecret(): Promise<string | null> {
  if (Platform.OS === "web") {
    return null;
  }
  try {
    return await SecureStore.getItemAsync(BIOMETRIC_TOKEN_KEY, {
      requireAuthentication: true,
      authenticationPrompt: "Verifikasi Sidik Jari / Face ID untuk masuk",
    });
  } catch {
    return null;
  }
}

export async function clearBiometricSecret(): Promise<void> {
  await deleteLocalValue(BIOMETRIC_TOKEN_KEY);
  await deleteLocalValue(BIOMETRIC_TOKEN_PRESENT_KEY);
}
