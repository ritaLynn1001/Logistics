import type { Request, Response } from "express";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import prisma from "../db/prismaClient.js";
import { updateAdminProfileSchema } from "../schema/adminSchema.js";
import { comparePassword, hashPassword } from "../utils/password.js";

const adminUploadsDirectory = fileURLToPath(new URL("../../public/uploads/profiles/admins/", import.meta.url));
const MAX_PROFILE_IMAGE_SIZE = 5 * 1024 * 1024;
const PROFILE_IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function matchesImageSignature(extension: string, buffer: Buffer): boolean {
  switch (extension) {
    case "jpg":
      return buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff;
    case "png":
      return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    case "webp":
      return buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP";
    default:
      return false;
  }
}

export const getMyAdminProfile = async (_req: Request, res: Response) => {
  try {
    const adminId = res.locals.user.id;
    const admin = await prisma.admin.findUnique({
      where: { id: adminId },
      select: { id: true, name: true, email: true, profileImage: true },
    });

    if (!admin) {
      return res.status(404).json({ success: false, message: "Admin not found" });
    }

    return res.status(200).json({ success: true, data: admin });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to load admin profile" });
  }
};

export const updateMyAdminProfile = async (req: Request, res: Response) => {
  try {
    const adminId = res.locals.user.id;
    const data = updateAdminProfileSchema.parse(req.body);
    const existingAdmin = await prisma.admin.findUnique({ where: { id: adminId } });

    if (!existingAdmin) {
      return res.status(404).json({ success: false, message: "Admin not found" });
    }

    if (data.currentPassword && data.newPassword) {
      const passwordMatches = await comparePassword(data.currentPassword, existingAdmin.password);
      if (!passwordMatches) {
        return res.status(400).json({ success: false, message: "Current password is incorrect" });
      }
    }

    const admin = await prisma.admin.update({
      where: { id: adminId },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.newPassword && { password: await hashPassword(data.newPassword) }),
      },
      select: { id: true, name: true, email: true, profileImage: true },
    });

    return res.status(200).json({ success: true, message: "Admin profile updated", data: admin });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return res.status(409).json({ success: false, message: "That email is already in use" });
    }
    return res.status(500).json({ success: false, message: "Failed to update admin profile" });
  }
};

export const uploadMyAdminProfileImage = async (req: Request, res: Response) => {
  const adminId = res.locals.user.id;
  const contentType = req.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  const buffer = req.body;
  const extension = contentType ? PROFILE_IMAGE_EXTENSIONS[contentType] : undefined;

  if (!extension || !Buffer.isBuffer(buffer) || buffer.length === 0) {
    return res.status(400).json({ success: false, message: "Choose a JPG, PNG, or WebP image" });
  }

  if (buffer.length > MAX_PROFILE_IMAGE_SIZE) {
    return res.status(413).json({ success: false, message: "Profile image must be 5 MB or smaller" });
  }

  if (!matchesImageSignature(extension, buffer)) {
    return res.status(400).json({ success: false, message: "The selected file is not a valid image" });
  }
  const profileImage = path.posix.join("uploads", "profiles", "admins", `admin-${adminId}.${extension}`);
  const absolutePath = path.join(adminUploadsDirectory, `admin-${adminId}.${extension}`);

  try {
    const existingAdmin = await prisma.admin.findUnique({ where: { id: adminId }, select: { profileImage: true } });
    if (!existingAdmin) return res.status(404).json({ success: false, message: "Admin not found" });

    await mkdir(adminUploadsDirectory, { recursive: true });
    await writeFile(absolutePath, buffer);
    const admin = await prisma.admin.update({
      where: { id: adminId },
      data: { profileImage },
      select: { id: true, name: true, email: true, profileImage: true },
    });

    const previousImage = existingAdmin.profileImage;
    if (previousImage && previousImage !== profileImage && previousImage.startsWith(`uploads/profiles/admins/admin-${adminId}.`)) {
      await unlink(path.join(adminUploadsDirectory, path.basename(previousImage))).catch(() => {});
    }

    return res.status(200).json({ success: true, message: "Profile photo updated", data: admin });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to upload profile photo" });
  }
};
