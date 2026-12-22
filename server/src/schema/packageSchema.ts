import { z } from "zod";

export const createPackageSchema = z.object({
  senderId: z.coerce.number().int().positive(),
  receiverId: z.coerce.number().int().positive(),
  packageType: z.string().min(1),
  weight: z.coerce.number().positive(),
});

export const updatePackageSchema = createPackageSchema.partial();