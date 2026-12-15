import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email sekolah wajib diisi.")
    .email("Format email tidak valid."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Masukkan email sekolah yang terdaftar.")
    .email("Format email tidak valid."),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const verifyResetOtpSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email sekolah wajib diisi.")
    .email("Format email tidak valid."),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Kode OTP harus tepat 6 digit angka."),
});

export type VerifyResetOtpFormValues = z.infer<typeof verifyResetOtpSchema>;

export const resetPasswordSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(1, "Email wajib diisi.")
      .email("Format email tidak valid."),
    token: z.string().trim().min(1, "Token verifikasi OTP wajib diisi."),
    password: z.string().min(8, "Kata sandi baru minimal 8 karakter."),
    passwordConfirmation: z
      .string()
      .min(1, "Konfirmasi kata sandi wajib diisi."),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    path: ["passwordConfirmation"],
    message: "Konfirmasi kata sandi baru tidak cocok.",
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Kata sandi saat ini wajib diisi."),
    password: z.string().min(8, "Kata sandi baru minimal 8 karakter."),
    confirmation: z.string().min(1, "Konfirmasi kata sandi wajib diisi."),
  })
  .refine((data) => data.password === data.confirmation, {
    path: ["confirmation"],
    message: "Konfirmasi kata sandi baru tidak cocok.",
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
