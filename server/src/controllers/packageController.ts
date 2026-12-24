import type { Request, Response } from "express";
import { randomUUID } from "crypto";

import prisma from "../db/prismaClient";
import { createPackageSchema } from "../schema/packageSchema";
import type { Request, Response } from "express";
import { paginationSchema } from "../schema/paginationSchema";
import { updatePackageSchema } from "../schema/packageSchema";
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
  req: Request,
  res: Response
) => {
  try {
    const { page, limit } = paginationSchema.parse(req.query);

    const search = String(req.query.search || "").trim();

    const skip = (page - 1) * limit;

    const packageId = Number(search);

    const where = search
      ? {
          OR: [
            ...(Number.isInteger(packageId)
              ? [
                  {
                    id: packageId,
                  },
                ]
              : []),

            {
              trackingId: {
                contains: search,
                mode: "insensitive" as const,
              },
            },

            {
              sender: {
                is: {
                  name: {
                    contains: search,
                    mode: "insensitive" as const,
                  },
                },
              },
            },

            {
              receiver: {
                is: {
                  name: {
                    contains: search,
                    mode: "insensitive" as const,
                  },
                },
              },
            },
          ],
        }
      : {};

    const [packages, total] = await Promise.all([
      prisma.package.findMany({
        where,
        skip,
        take: limit,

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
      }),

      prisma.package.count({
        where,
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: packages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get packages",
    });
  }
};

// UPDATE PACKAGE
export const updatePackage = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    const data = updatePackageSchema.parse(req.body);

    const existingPackage = await prisma.package.findUnique({
      where: { id },
    });

    if (!existingPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    if (
      data.senderId &&
      data.receiverId &&
      data.senderId === data.receiverId
    ) {
      return res.status(400).json({
        success: false,
        message: "Sender and receiver cannot be the same user",
      });
    }

    if (data.senderId) {
      const sender = await prisma.user.findUnique({
        where: { id: data.senderId },
      });

      if (!sender) {
        return res.status(404).json({
          success: false,
          message: "Sender not found",
        });
      }
    }

    if (data.receiverId) {
      const receiver = await prisma.user.findUnique({
        where: { id: data.receiverId },
      });

      if (!receiver) {
        return res.status(404).json({
          success: false,
          message: "Receiver not found",
        });
      }
    }

    const updatedPackage = await prisma.package.update({
      where: { id },
      data,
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
      message: "Package updated successfully",
      data: updatedPackage,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update package",
    });
  }
};

// DELETE PACKAGE
export const deletePackage = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    const existingPackage = await prisma.package.findUnique({
      where: { id },
    });

    if (!existingPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    await prisma.package.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Package deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete package",
    });
  }
};