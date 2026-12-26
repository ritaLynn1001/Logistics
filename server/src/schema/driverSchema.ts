import { z } from "zod";

export const createDriverSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  vehicleNo: z.string().min(2),
  password: z.string().min(6),
  townshipId: z.coerce.number().int().positive(),
});

export const updateDriverSchema = createDriverSchema.partial();

export const driverQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(8),
  search: z.string().trim().default(""),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(8),
});