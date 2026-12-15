import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";

// Generate temporary password
export const generatePassword = () => {
  return randomBytes(12).toString("base64url");
};

// Hash password
export const hashPassword = async (password: string) => {
  return await bcrypt.hash(password, 10);
};

// Compare plain password with hashed password
export const comparePassword = async (
  password: string,
  hashedPassword: string
) => {
  return await bcrypt.compare(password, hashedPassword);
};