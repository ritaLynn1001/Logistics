import type { Request, Response } from "express";
import { randomUUID } from "crypto";

import prisma from "../db/prismaClient.js";
import {
  assignPackageSchema,
  assignPackagesSchema,
  createPackageSchema,
  updatePackageSchema,
} from "../schema/packageSchema.js";
import { paginationSchema } from "../schema/paginationSchema.js";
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
            township: {
              select: {
                    id: true,
                name: true,
                    city: { select: { id: true, name: true } },
              },
            },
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
              township: {
                select: {
                  id: true,
                  name: true,
                  city: { select: { id: true, name: true } },
                },
              },
            },
          },
          driver: {
            select: {
              id: true,
              name: true,
              phone: true,
              status: true,
              township: {
                select: {
                  city: { select: { id: true, name: true } },
                },
              },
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

export const assignPackage = async (req: Request, res: Response) => {
  try {
    const packageId = Number(req.params.id);
    if (!Number.isInteger(packageId) || packageId <= 0) {
      return res.status(400).json({ success: false, message: "Invalid package ID" });
    }

    const { driverId } = assignPackageSchema.parse(req.body);
    const [packageRecord, driver] = await Promise.all([
      prisma.package.findUnique({
        where: { id: packageId },
        include: { receiver: { select: { township: { select: { id: true } } } } },
      }),
      prisma.driver.findUnique({
        where: { id: driverId },
        select: { id: true, status: true, townshipId: true },
      }),
    ]);

    if (!packageRecord) {
      return res.status(404).json({ success: false, message: "Package not found" });
    }
    if (!driver) {
      return res.status(404).json({ success: false, message: "Driver not found" });
    }
    if (packageRecord.status !== "PENDING") {
      return res.status(409).json({ success: false, message: "Only pending packages can be assigned" });
    }
    if (driver.status !== "ACTIVE") {
      return res.status(409).json({ success: false, message: "Driver is not active" });
    }
    if (packageRecord.receiver.township.id !== driver.townshipId) {
      return res.status(400).json({ success: false, message: "Driver must serve the package destination township" });
    }

    const [updatedPackage] = await prisma.$transaction([
      prisma.package.update({
        where: { id: packageId },
        data: { driverId, status: "DELIVERY" },
        include: {
          sender: { select: { id: true, name: true } },
          receiver: { select: { id: true, name: true } },
          driver: { select: { id: true, name: true, status: true } },
        },
      }),
      prisma.driver.update({ where: { id: driverId }, data: { status: "BUSY" } }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Package assigned successfully",
      data: updatedPackage,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to assign package" });
  }
};

export const assignPackages = async (req: Request, res: Response) => {
  try {
    const { driverId, packageIds } = assignPackagesSchema.parse(req.body);
    const uniquePackageIds = [...new Set(packageIds)];
    const driver = await prisma.driver.findUnique({
      where: { id: driverId },
      select: { id: true, name: true, status: true, townshipId: true },
    });

    if (!driver) {
      return res.status(404).json({ success: false, message: "Driver not found" });
    }
    if (driver.status !== "ACTIVE") {
      return res.status(409).json({ success: false, message: "Driver is not active" });
    }

    const packages = await prisma.package.findMany({
      where: { id: { in: uniquePackageIds } },
      select: {
        id: true,
        trackingId: true,
        status: true,
        receiver: { select: { townshipId: true } },
      },
    });

    if (packages.length !== uniquePackageIds.length) {
      return res.status(404).json({ success: false, message: "One or more packages were not found" });
    }
    if (packages.some((item) => item.status !== "PENDING")) {
      return res.status(409).json({ success: false, message: "Only pending packages can be assigned" });
    }
    const firstPackage = packages[0];
    if (!firstPackage) {
      return res.status(400).json({ success: false, message: "Select at least one package" });
    }
    const destinationTownshipId = firstPackage.receiver.townshipId;
    if (packages.some((item) => item.receiver.townshipId !== destinationTownshipId)) {
      return res.status(400).json({ success: false, message: "All selected packages must have the same destination township" });
    }
    if (driver.townshipId !== destinationTownshipId) {
      return res.status(400).json({ success: false, message: "Driver must serve the packages' destination township" });
    }

    const updatedPackages = await prisma.$transaction(async (transaction) => {
      const driverUpdate = await transaction.driver.updateMany({
        where: { id: driverId, status: "ACTIVE" },
        data: { status: "BUSY" },
      });
      if (driverUpdate.count !== 1) throw new Error("DRIVER_NOT_ACTIVE");

      const packageUpdate = await transaction.package.updateMany({
        where: { id: { in: uniquePackageIds }, status: "PENDING" },
        data: { driverId, status: "DELIVERY" },
      });
      if (packageUpdate.count !== uniquePackageIds.length) throw new Error("PACKAGES_NOT_PENDING");
      return transaction.package.findMany({
        where: { id: { in: uniquePackageIds } },
        include: {
          sender: { select: { id: true, name: true } },
          receiver: { select: { id: true, name: true } },
          driver: { select: { id: true, name: true, status: true } },
        },
      });
    });

    return res.status(200).json({
      success: true,
      message: `${updatedPackages.length} packages assigned successfully`,
      data: updatedPackages,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "DRIVER_NOT_ACTIVE") {
      return res.status(409).json({ success: false, message: "Driver is no longer active" });
    }
    if (error instanceof Error && error.message === "PACKAGES_NOT_PENDING") {
      return res.status(409).json({ success: false, message: "One or more packages are no longer pending" });
    }
    return res.status(500).json({ success: false, message: "Failed to assign packages" });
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
      data: {
        ...(data.senderId !== undefined && {
          sender: { connect: { id: data.senderId } },
        }),
        ...(data.receiverId !== undefined && {
          receiver: { connect: { id: data.receiverId } },
        }),
        ...(data.packageType !== undefined && { packageType: data.packageType }),
        ...(data.weight !== undefined && { weight: data.weight }),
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
