import type { Request, Response } from "express";
import { hashSync } from "bcryptjs";
import prisma from "../db/prismaClient.js";
import {
  createDriverSchema,
  updateDriverSchema,
import 
} from "../schema/driverSchema.js";

import { paginationSchema } from "../schema/paginationSchema.js";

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
  const { page, limit } = paginationSchema.parse(req.query);

  const skip = (page - 1) * limit;

  const [drivers, total] = await Promise.all([
    prisma.driver.findMany({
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
        profile: true,
        status: true,
        townshipId: true,
        createdAt: true,
      },
    }),

    prisma.driver.count(),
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