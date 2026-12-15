import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  verifyResetOtpSchema,
} from "@/features/auth/auth-schemas";

describe("auth-schemas", () => {
  it("validates login credentials", () => {
    expect(
      loginSchema.safeParse({
        email: "aunty@albiruni.sch.id",
        password: "secret",
      }).success
    ).toBe(true);

    expect(
      loginSchema.safeParse({
        email: "invalid-email",
        password: "",
      }).success
    ).toBe(false);
  });

  it("validates forgot password email", () => {
    expect(
      forgotPasswordSchema.safeParse({ email: "aunty@albiruni.sch.id" }).success
    ).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: "" }).success).toBe(false);
  });

  it("validates 6-digit numeric reset OTP codes", () => {
    expect(
      verifyResetOtpSchema.safeParse({
        email: "aunty@albiruni.sch.id",
        otp: "482910",
      }).success
    ).toBe(true);

    expect(
      verifyResetOtpSchema.safeParse({
        email: "aunty@albiruni.sch.id",
        otp: "48291",
      }).success
    ).toBe(false);

    expect(
      verifyResetOtpSchema.safeParse({
        email: "aunty@albiruni.sch.id",
        otp: "48A910",
      }).success
    ).toBe(false);
  });

  it("rejects mismatched password confirmation in reset and change schemas", () => {
    const resetResult = resetPasswordSchema.safeParse({
      email: "aunty@albiruni.sch.id",
      token: "token-123",
      password: "password123",
      passwordConfirmation: "different123",
    });
    expect(resetResult.success).toBe(false);

    const changeResult = changePasswordSchema.safeParse({
      currentPassword: "oldpassword",
      password: "newpassword123",
      confirmation: "mismatch123",
    });
    expect(changeResult.success).toBe(false);
  });
});
