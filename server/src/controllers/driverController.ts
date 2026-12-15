import type { Request, Response } from "express";
import { hashSync } from "bcryptjs";
import { randomUUID } from "crypto";
import path from "path";
import fs from "fs";

import prisma from "../db/prismaClient";

import {
  createDriverSchema,
  updateDriverSchema,
} from "../schema/driverSchema";

import { paginationSchema } from "../schema/paginationSchema";


// ==============================
// CREATE DRIVER
// ==============================

export const createDriver = async (
  req: Request,
  res: Response
) => {
  const data = createDriverSchema.parse(req.body);

  const township = await prisma.township.findUnique({
    where: {
      id: data.townshipId,
    },
  });

  if (!township) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    return res.status(400).json({
      success: false,
      message: "Invalid township",
    });
  }

  let profilePath: string | null = null;

  // Profile image upload
  if (req.file) {
    const extension = path.extname(
      req.file.originalname
    );

    const imageName =
      `driver-${randomUUID()}${extension}`;

    const uploadFolder =
      "uploads/profiles/drivers";

    const newPath = path.join(
      uploadFolder,
      imageName
    );

    fs.renameSync(req.file.path, newPath);

    profilePath =
      `uploads/profiles/drivers/${imageName}`;
  }

  const driver = await prisma.driver.create({
    data: {
      ...data,
      password: hashSync(data.password, 10),
      profile: profilePath,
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
  });

  return res.status(201).json({
    success: true,
    message: "Driver created successfully",
    data: driver,
  });
};


// ==============================
// GET ALL DRIVERS + PAGINATION
// ==============================

export const getDrivers = async (
  req: Request,
  res: Response
) => {
  const { page, limit } =
    paginationSchema.parse(req.query);

  const skip = (page - 1) * limit;

  const [drivers, total] =
    await Promise.all([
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


// ==============================
// GET DRIVER BY ID
// ==============================

export const getDriverById = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);

  const driver =
    await prisma.driver.findUnique({
      where: {
        id,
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


// ==============================
// UPDATE DRIVER
// ==============================

export const updateDriver = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);

  const data =
    updateDriverSchema.parse(req.body);

  const existingDriver =
    await prisma.driver.findUnique({
      where: {
        id,
      },
    });

  if (!existingDriver) {
    if (
      req.file &&
      fs.existsSync(req.file.path)
    ) {
      fs.unlinkSync(req.file.path);
    }

    return res.status(404).json({
      success: false,
      message: "Driver not found",
    });
  }

  const updateData: any = {
    ...data,
  };

  // Password ပါလာမှ hash
  if (data.password) {
    updateData.password =
      hashSync(data.password, 10);
  }

  // New profile image
  if (req.file) {
    const extension = path.extname(
      req.file.originalname
    );

    const imageName =
      `driver-${randomUUID()}${extension}`;

    const newPath =
      `uploads/profiles/drivers/${imageName}`;

    fs.renameSync(
      req.file.path,
      newPath
    );

    // Delete old profile
    if (
      existingDriver.profile &&
      fs.existsSync(existingDriver.profile)
    ) {
      fs.unlinkSync(existingDriver.profile);
    }

    updateData.profile = newPath;
  }

  const driver =
    await prisma.driver.update({
      where: {
        id,
      },

      data: updateData,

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
    });

  return res.json({
    success: true,
    message: "Driver updated successfully",
    data: driver,
  });
};


// ==============================
// DELETE DRIVER
// ==============================

export const deleteDriver = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);

  const driver =
    await prisma.driver.findUnique({
      where: {
        id,
      },
    });

  if (!driver) {
    return res.status(404).json({
      success: false,
      message: "Driver not found",
    });
  }

  await prisma.$transaction([
    prisma.gPSLocation.deleteMany({
      where: {
        driverId: id,
      },
    }),

    prisma.driver.delete({
      where: {
        id,
      },
    }),
  ]);

  // Delete profile after DB delete success
  if (
    driver.profile &&
    fs.existsSync(driver.profile)
  ) {
    fs.unlinkSync(driver.profile);
  }

  return res.status(200).json({
    success: true,
    message: "Driver deleted successfully",
  });
};