import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z
    .string()
    .email("Invalid email format"),

  password: z
    .string()
    .min(1, "Password is required"),
});

export const updateAdminProfileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").optional(),
  email: z.string().email("Invalid email format").optional(),
  currentPassword: z.string().min(1, "Current password is required").optional(),
  newPassword: z.string().min(8, "New password must be at least 8 characters").optional(),
}).refine((data) => Boolean(data.currentPassword) === Boolean(data.newPassword), {
  message: "Enter both current and new passwords to change your password",
});
