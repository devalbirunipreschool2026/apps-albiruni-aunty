import Constants from "expo-constants";
import * as Device from "expo-device";
import { Platform } from "react-native";
import { apiRequest } from "@/shared/api/http-client";
import type { ApiResponse, AuthUser } from "@/shared/api/types";

export interface ForgotPasswordResponse {
  message: string;
  channel?: string;
  expires_in_minutes?: number;
  max_attempts?: number;
}

export interface VerifyResetOtpResponse {
  message: string;
  reset_token: string;
  expires_in_minutes: number;
}

export interface ResetPasswordPayload {
  email: string;
  token?: string;
  otp?: string;
  password: string;
  password_confirmation: string;
}

export function formatAuthError(
  res: Extract<ApiResponse<unknown>, { ok: false }>
): string {
  if (res.status === 429 || res.code === "TOO_MANY_REQUESTS") {
    return (
      res.message ||
      "Terlalu banyak percobaan. Silakan tunggu beberapa saat sebelum mencoba lagi."
    );
  }
  const otpError = res.fieldErrors.otp?.[0];
  if (otpError) {
    return otpError;
  }
  return res.message;
}

export async function loginWithPasswordRequest(
  email: string,
  password: string
): Promise<ApiResponse<{ token: string; user: AuthUser }>> {
  const deviceName =
    Device.modelName ?? Constants.deviceName ?? `${Platform.OS}-guru-app`;

  return apiRequest<{ token: string; user: AuthUser }>("/auth/token", {
    method: "POST",
    skipAuth: true,
    body: {
      email: email.trim(),
      password,
      device_name: deviceName,
      expected_role: "guru",
    },
  });
}

export async function requestResetOtp(
  email: string
): Promise<ApiResponse<ForgotPasswordResponse>> {
  return apiRequest<ForgotPasswordResponse>("/auth/forgot-password", {
    method: "POST",
    skipAuth: true,
    body: {
      email: email.trim(),
      channel: "mobile",
    },
  });
}

export async function verifyResetOtp(
  email: string,
  otp: string
): Promise<ApiResponse<VerifyResetOtpResponse>> {
  return apiRequest<VerifyResetOtpResponse>("/auth/verify-reset-otp", {
    method: "POST",
    skipAuth: true,
    body: {
      email: email.trim(),
      otp: otp.trim(),
    },
  });
}

export async function submitResetPassword(
  payload: ResetPasswordPayload
): Promise<ApiResponse<{ message: string }>> {
  return apiRequest<{ message: string }>("/auth/reset-password", {
    method: "POST",
    skipAuth: true,
    body: payload,
  });
}
