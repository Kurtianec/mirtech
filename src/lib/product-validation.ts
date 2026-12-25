import { z } from "zod";

const optionalText = z.union([z.string().trim().max(500), z.null()]).optional();

export const productSchema = z.object({
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(5000),
  price: z.coerce.number().int().min(0).max(100_000_000),
  condition: z.string().trim().min(1).max(80),
  category: z.string().trim().min(1).max(100),
  processor: optionalText,
  ram: optionalText,
  storage: optionalText,
  year: z.union([z.string().trim().max(20), z.null()]).optional(),
  imageUrl: z.union([z.string().trim().max(2048), z.null()]).optional(),
  available: z.boolean().optional(),
});

export const productUpdateSchema = productSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "No product fields supplied",
);
