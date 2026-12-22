import type { Request, Response } from "express";
import { randomUUID } from "crypto";

import prisma from "../db/prismaClient";
import { createPackageSchema } from "../schema/packageSchema";


// CREATE PACKAGE
export const createPackage = async (
  req: Request,
  res: Response
) => {
  try {
    const data = createPackageSchema.parse(req.body);

    if (data.senderId === data.receiverId) {
      return res.status(400).json({
        success: false,
        message: "Sender and receiver cannot be the same user",
      });
    }

    const sender = await prisma.user.findUnique({
      where: {
        id: data.senderId,
      },
    });

    if (!sender) {
      return res.status(404).json({
        success: false,
        message: "Sender not found",
      });
    }

    const receiver = await prisma.user.findUnique({
      where: {
        id: data.receiverId,
      },
    });

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "Receiver not found",
      });
    }

    const trackingId =
      `PKG-${randomUUID().slice(0, 8).toUpperCase()}`;

    const qrToken = randomUUID();

    const packageData = await prisma.package.create({
      data: {
        senderId: data.senderId,
        receiverId: data.receiverId,
        packageType: data.packageType,
        weight: data.weight,
        trackingId,
        qrToken,
      },

      include: {
        sender: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },

        receiver: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Package created successfully",
      data: packageData,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create package",
    });
  }
};


// GET ALL PACKAGES
export const getPackages = async (
  _req: Request,
  res: Response
) => {
  try {
    const packages = await prisma.package.findMany({
      orderBy: {
        createdAt: "desc",
      },

      include: {
        sender: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },

        receiver: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: packages,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get packages",
    });
  }
};