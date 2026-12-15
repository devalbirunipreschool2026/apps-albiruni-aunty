import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import {
  authenticateWithBiometrics,
  disableBiometricLock,
  enableBiometricLock,
  getBiometricCapability,
  hasPromptedBiometricOptIn,
  hasStoredBiometricSecret,
  isBiometricLockEnabled,
  markBiometricOptInPrompted,
  type BiometricCapability,
} from "@/shared/lib/biometrics";

const BIOMETRIC_BACKGROUND_LOCK_MS = 30000;

export function useBiometricSession(isAuthenticated: boolean) {
  const [biometricLocked, setBiometricLocked] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [biometricLoginReady, setBiometricLoginReady] = useState(false);
  const [shouldPromptBiometricOptIn, setShouldPromptBiometricOptIn] =
    useState(false);
  const [biometricCapability, setBiometricCapability] =
    useState<BiometricCapability>({
      available: false,
      hasHardware: false,
      isEnrolled: false,
      label: "Biometrik",
    });

  const backgroundTimestampRef = useRef<number | null>(null);
  const appStateRef = useRef<string>(AppState.currentState ?? "active");

  const syncBiometricState = useCallback(
    async (hasAuthenticatedUser: boolean) => {
      const [capability, enabled, prompted, hasSecret] = await Promise.all([
        getBiometricCapability(),
        isBiometricLockEnabled(),
        hasPromptedBiometricOptIn(),
        hasStoredBiometricSecret(),
      ]);
      setBiometricCapability(capability);

      if (enabled && !capability.available) {
        await disableBiometricLock(false);
        setBiometricEnabled(false);
        setBiometricLoginReady(false);
        setShouldPromptBiometricOptIn(false);
        return false;
      }

      setBiometricEnabled(enabled);
      setBiometricLoginReady(enabled && hasSecret && capability.available);
      setShouldPromptBiometricOptIn(
        hasAuthenticatedUser && capability.available && !enabled && !prompted
      );
      return enabled && capability.available;
    },
    []
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      const prevState = appStateRef.current;
      appStateRef.current = nextState;

      if (
        (prevState === "active" && nextState === "background") ||
        nextState === "inactive"
      ) {
        if (backgroundTimestampRef.current === null) {
          backgroundTimestampRef.current = Date.now();
        }
        return;
      }

      if (nextState === "active") {
        const leftAt = backgroundTimestampRef.current;
        backgroundTimestampRef.current = null;
        if (
          isAuthenticated &&
          biometricEnabled &&
          biometricCapability.available &&
          leftAt !== null &&
          Date.now() - leftAt >= BIOMETRIC_BACKGROUND_LOCK_MS
        ) {
          setBiometricLocked(true);
        }
      }
    });

    return () => subscription.remove();
  }, [isAuthenticated, biometricEnabled, biometricCapability.available]);

  const unlockWithBiometrics = useCallback(async () => {
    const result = await authenticateWithBiometrics(
      `Verifikasi ${biometricCapability.label} untuk membuka Al-Biruni Aunty`
    );
    if (result.ok) {
      setBiometricLocked(false);
    }
    return result;
  }, [biometricCapability.label]);

  const toggleBiometricLock = useCallback(async (nextEnabled: boolean) => {
    if (nextEnabled) {
      const res = await enableBiometricLock();
      if (res.ok) {
        const hasSecret = await hasStoredBiometricSecret();
        setBiometricEnabled(true);
        setBiometricLoginReady(hasSecret);
        setShouldPromptBiometricOptIn(false);
      }
      return res;
    }

    const res = await disableBiometricLock(true);
    if (res.ok) {
      setBiometricEnabled(false);
      setBiometricLoginReady(false);
    }
    return res;
  }, []);

  const dismissBiometricOptIn = useCallback(async () => {
    await markBiometricOptInPrompted();
    setShouldPromptBiometricOptIn(false);
  }, []);

  const resetBiometricSession = useCallback((clearPreference = false) => {
    setBiometricLocked(false);
    setShouldPromptBiometricOptIn(false);
    if (clearPreference) {
      setBiometricEnabled(false);
      setBiometricLoginReady(false);
    }
  }, []);

  return {
    biometricLocked,
    setBiometricLocked,
    biometricEnabled,
    biometricLoginReady,
    biometricCapability,
    shouldPromptBiometricOptIn,
    syncBiometricState,
    unlockWithBiometrics,
    toggleBiometricLock,
    dismissBiometricOptIn,
    resetBiometricSession,
  };
}
