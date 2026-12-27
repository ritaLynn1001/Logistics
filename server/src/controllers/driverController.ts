import type { Request, Response } from "express";
import { hashSync } from "bcryptjs";
import prisma from "../db/prismaClient.js";
import {
  createDriverSchema,
  driverQuerySchema,
  updateDriverSchema,
} from "../schema/driverSchema.js";

export const createDriver = async (req: Request, res: Response) => {
  const data = createDriverSchema.parse(req.body);

  const township = await prisma.township.findUnique({
    where: { id: data.townshipId },
  });

  if (!township) {
    return res.status(400).json({
      success: false,
      message: "Invalid township",
    });
  }

  const driver = await prisma.driver.create({
    data: {
      ...data,
      password: hashSync(data.password, 10),
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      vehicleNo: true,
      status: true,
      townshipId: true,
      createdAt: true,
    },
  });

  return res.status(201).json({
    success: true,
    message: "Driver created successfully",
    data: driver,
  });
};

export const getDrivers = async (req: Request, res: Response) => {
  const { page, limit, search } = driverQuerySchema.parse(req.query);

  const skip = (page - 1) * limit;
  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { email: { contains: search, mode: "insensitive" as const } },
          { phone: { contains: search } },
          { vehicleNo: { contains: search, mode: "insensitive" as const } },
          {
            township: {
              is: {
                name: { contains: search, mode: "insensitive" as const },
              },
            },
          },
          {
            township: {
              is: {
                city: {
                  is: {
                    name: { contains: search, mode: "insensitive" as const },
                  },
                },
              },
            },
          },
        ],
      }
    : {};

  const [drivers, total] = await Promise.all([
    prisma.driver.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        vehicleNo: true,
        status: true,
        townshipId: true,
        township: {
          select: {
            name: true,
            cityId: true,
            city: {
              select: {
                name: true,
              },
            },
          },
        },
        createdAt: true,
      },
    }),

    prisma.driver.count({ where }),
  ]);

  return res.status(200).json({
    success: true,
    data: drivers,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

export const getDriverById = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const driver = await prisma.driver.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      vehicleNo: true,
      status: true,
      townshipId: true,
      createdAt: true,
    },
  });

  if (!driver) {
    return res.status(404).json({
      success: false,
      message: "Driver not found",
    });
  }

  return res.json({
    success: true,
    data: driver,
  });
};

export const updateDriver = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const data = updateDriverSchema.parse(req.body);

  const driver = await prisma.driver.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.email !== undefined && { email: data.email }),
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.vehicleNo !== undefined && { vehicleNo: data.vehicleNo }),
      ...(data.password !== undefined && {
        password: hashSync(data.password, 10),
      }),
      ...(data.townshipId !== undefined && {
        township: {
          connect: { id: data.townshipId },
        },
      }),
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      vehicleNo: true,
      status: true,
      townshipId: true,
      createdAt: true,
    },
  });

  return res.json({
    success: true,
    message: "Driver updated successfully",
    data: driver,
  });
};

export const deleteDriver = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid driver ID",
    });
  }

  const driver = await prisma.driver.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!driver) {
    return res.status(404).json({
      success: false,
      message: "Driver not found",
    });
  }

  const locationCount = await prisma.gPSLocation.count({
    where: { driverId: id },
  });
  if (locationCount > 0) {
    return res.status(409).json({
      success: false,
      message: "Cannot delete a driver with recorded GPS locations.",
    });
  }

  await prisma.driver.delete({ where: { id } });

  return res.status(200).json({
    success: true,
    message: "Driver deleted successfully",
  });
};
