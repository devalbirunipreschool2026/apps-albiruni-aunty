import {
  formatAuthError,
  requestResetOtp,
  submitResetPassword,
  verifyResetOtp,
} from "@/features/auth/auth-api";
import { apiRequest } from "@/shared/api/http-client";

jest.mock("@/shared/api/http-client", () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = apiRequest as jest.Mock;

describe("auth-api", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("sends channel mobile when requesting forgot password OTP", async () => {
    mockedApiRequest.mockResolvedValue({
      ok: true,
      status: 200,
      data: { message: "OTP sent", expires_in_minutes: 10, max_attempts: 5 },
    });

    await requestResetOtp("  aunty@albiruni.sch.id  ");
    expect(mockedApiRequest).toHaveBeenCalledWith("/auth/forgot-password", {
      method: "POST",
      skipAuth: true,
      body: {
        email: "aunty@albiruni.sch.id",
        channel: "mobile",
      },
    });
  });

  it("verifies 6-digit OTP and submits new password with reset token", async () => {
    mockedApiRequest.mockResolvedValue({
      ok: true,
      status: 200,
      data: { reset_token: "token-64", expires_in_minutes: 60 },
    });

    await verifyResetOtp("aunty@albiruni.sch.id", "482910");
    expect(mockedApiRequest).toHaveBeenCalledWith("/auth/verify-reset-otp", {
      method: "POST",
      skipAuth: true,
      body: {
        email: "aunty@albiruni.sch.id",
        otp: "482910",
      },
    });

    await submitResetPassword({
      email: "aunty@albiruni.sch.id",
      token: "token-64",
      password: "PasswordBaru123",
      password_confirmation: "PasswordBaru123",
    });
    expect(mockedApiRequest).toHaveBeenCalledWith("/auth/reset-password", {
      method: "POST",
      skipAuth: true,
      body: {
        email: "aunty@albiruni.sch.id",
        token: "token-64",
        password: "PasswordBaru123",
        password_confirmation: "PasswordBaru123",
      },
    });
  });

  it("prefers fieldErrors.otp and rate-limit copy in formatAuthError", () => {
    expect(
      formatAuthError({
        ok: false,
        status: 422,
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        fieldErrors: {
          otp: ["Kode OTP tidak sesuai. Sisa percobaan: 4."],
        },
      })
    ).toBe("Kode OTP tidak sesuai. Sisa percobaan: 4.");

    expect(
      formatAuthError({
        ok: false,
        status: 429,
        code: "TOO_MANY_REQUESTS",
        message: "",
        fieldErrors: {},
      })
    ).toContain("Terlalu banyak percobaan");
  });
});
