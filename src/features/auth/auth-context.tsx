import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { loginWithPasswordRequest } from "@/features/auth/auth-api";
import { useBiometricSession } from "@/features/auth/use-biometric-session";
import { apiRequest, registerUnauthorizedHandler } from "@/shared/api/http-client";
import { queryClient } from "@/shared/api/query-client";
import type { AuthUser } from "@/shared/api/types";
import { loginWithBiometrics } from "@/shared/lib/biometric-login";
import {
  disableBiometricLock,
  type BiometricCapability,
} from "@/shared/lib/biometrics";
import {
  registerDevicePushToken,
  unregisterDevicePushToken,
} from "@/shared/lib/push-notifications";
import {
  clearAuthToken,
  readAuthToken,
  saveAuthToken,
} from "@/shared/storage/token-storage";

interface LoginOutcome {
  ok: boolean;
  mustResetPassword?: boolean;
  email?: string;
  message?: string;
  fieldErrors?: Record<string, string[]>;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  biometricLocked: boolean;
  biometricEnabled: boolean;
  biometricLoginReady: boolean;
  biometricCapability: BiometricCapability;
  shouldPromptBiometricOptIn: boolean;
  signIn: (email: string, password: string) => Promise<LoginOutcome>;
  signInWithBiometrics: () => Promise<LoginOutcome>;
  signOut: () => Promise<void>;
  clearLocalSecurityState: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  unlockWithBiometrics: () => Promise<
    { ok: true } | { ok: false; message: string }
  >;
  toggleBiometricLock: (
    nextEnabled: boolean
  ) => Promise<{ ok: true } | { ok: false; message: string }>;
  dismissBiometricOptIn: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [fcmToken, setFcmToken] = useState<string | null>(null);

  const {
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
  } = useBiometricSession(Boolean(user));

  const finalizeSessionLogin = async (nextUser: AuthUser) => {
    await syncBiometricState(true);
    setBiometricLocked(false);
    setUser(nextUser);
    const pushToken = await registerDevicePushToken();
    if (pushToken) {
      setFcmToken(pushToken);
    }
  };

  const hydrate = useCallback(async () => {
    const token = await readAuthToken();
    if (!token) {
      await syncBiometricState(false);
      setBiometricLocked(false);
      setUser(null);
      setLoading(false);
      return;
    }

    const res = await apiRequest<{ user: AuthUser }>("/auth/me", { token });
    if (!res.ok || res.data.user.role !== "guru") {
      await clearAuthToken();
      await syncBiometricState(false);
      setBiometricLocked(false);
      setUser(null);
      setLoading(false);
      return;
    }

    const lockRequired = await syncBiometricState(true);
    setBiometricLocked(lockRequired);
    setUser(res.data.user);
    setLoading(false);

    const pushToken = await registerDevicePushToken();
    if (pushToken) {
      setFcmToken(pushToken);
    }
  }, [setBiometricLocked, syncBiometricState]);

  useEffect(() => {
    const unregister = registerUnauthorizedHandler(async () => {
      await clearAuthToken();
      queryClient.clear();
      setFcmToken(null);
      resetBiometricSession();
      setUser(null);
      setLoading(false);
    });

    const timer = setTimeout(() => {
      void hydrate();
    }, 0);

    return () => {
      unregister();
      clearTimeout(timer);
    };
  }, [hydrate, resetBiometricSession]);

  const signIn = async (
    email: string,
    password: string
  ): Promise<LoginOutcome> => {
    const res = await loginWithPasswordRequest(email, password);
    if (!res.ok) {
      if (res.code === "MUST_RESET_PASSWORD") {
        return {
          ok: false,
          mustResetPassword: true,
          email: res.email ?? email.trim(),
          message: res.message,
        };
      }
      return {
        ok: false,
        message: res.message,
        fieldErrors: res.fieldErrors,
      };
    }

    await saveAuthToken(res.data.token);
    await finalizeSessionLogin(res.data.user);
    return { ok: true };
  };

  const signInWithBiometrics = async (): Promise<LoginOutcome> => {
    const result = await loginWithBiometrics();
    if (!result.ok) {
      if (result.revoked) {
        resetBiometricSession(true);
      }
      return {
        ok: false,
        mustResetPassword: result.mustResetPassword,
        email: result.email,
        message: result.message,
      };
    }

    await finalizeSessionLogin(result.user);
    return { ok: true };
  };

  const signOut = async () => {
    try {
      await unregisterDevicePushToken(fcmToken);
      await apiRequest("/auth/logout", { method: "POST", timeoutMs: 5000 });
    } finally {
      await clearAuthToken();
      queryClient.clear();
      setFcmToken(null);
      resetBiometricSession(false);
      await syncBiometricState(false);
      setUser(null);
    }
  };

  const refreshProfile = async () => {
    await hydrate();
  };

  const clearLocalSecurityState = async () => {
    await clearAuthToken();
    await disableBiometricLock(false);
    queryClient.clear();
    setFcmToken(null);
    resetBiometricSession(true);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        biometricLocked,
        biometricEnabled,
        biometricLoginReady,
        biometricCapability,
        shouldPromptBiometricOptIn,
        signIn,
        signInWithBiometrics,
        signOut,
        clearLocalSecurityState,
        refreshProfile,
        unlockWithBiometrics,
        toggleBiometricLock,
        dismissBiometricOptIn,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus dipanggil di dalam AuthProvider.");
  }
  return ctx;
}
