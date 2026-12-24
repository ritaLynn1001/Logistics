
import type { Request, Response } from "express";
import prisma from "../db/prismaClient.js";
import { adminLoginSchema } from "../schema/adminSchema.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { flattenError } from "zod";

export const adminLogin = async (req: Request, res: Response) => {
  try {
    // Validate request body
    const result = adminLoginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: flattenError(result.error),
      });
    }

    const { email, password } = result.data;

    // Find admin by email
    const admin = await prisma.admin.findUnique({
      where: { email },
    });

    if (!admin) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Generate JWT
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not configured");
    }

    const token = jwt.sign(
      {
        id: admin.id,
        role: "ADMIN",
      },
      jwtSecret,
      { expiresIn: "1d" }
    );

    // 5. Return response
    return res.status(200).json({
      message: "Admin login successful",
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


export const userLogin = async (req: Request, res: Response) => {
  try {
    // Validate request body
    const result = adminLoginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: flattenError(result.error),
      });
    }

    const { email, password } = result.data;

    //  Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Generate JWT
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not configured");
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: "USER",
      },
      jwtSecret,
      { expiresIn: "1d" }
    );

    // Return response
    return res.status(200).json({
      message: "User login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        mustChangePassword: user.mustChangePassword,
      },
    });
  } catch (error) {
    console.error("User login error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};