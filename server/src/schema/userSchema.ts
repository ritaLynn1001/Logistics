import { z } from "zod";

//for creating a new user, all fields are required
export const createUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),

  email: z.string().email("Invalid email format"),

  phone: z.string().min(1, "Phone number is required"),

  password: z.string().min(8, "Password must be at least 8 characters"),

  townshipId: z.number().int().positive("Invalid township ID"),
});

//for updating user information, all fields are optional
export const updateUserSchema = z.object({
  name: z.string().trim().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(1).optional(),
  townshipId: z.number().int().positive().optional(),
});

//for searching users with optional search keyword
export const userQuerySchema = z.object({
  search: z.string().trim().optional(),
}); //this validates the optional search keyword

//for changing password, both current and new passwords are required
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
});
