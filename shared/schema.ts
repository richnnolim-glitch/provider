
import { z } from "zod";

export const providerStructureSchema = z.record(
  z.string(),
  z.record(z.string(), z.array(z.string()))
);

export const numbersDataSchema = z.object({
  numbers: z.array(z.string()),
});

export const tempUploadSchema = z.object({
  numbers: z.array(z.string()),
  timestamp: z.number(),
});

export const metadataSchema = z.object({
  source: z.enum(["system", "user"]),
});

export const configSchema = z.object({
  mergeTimeHours: z.number().default(24),
});

export type ProviderStructure = z.infer<typeof providerStructureSchema>;
export type NumbersData = z.infer<typeof numbersDataSchema>;
export type TempUpload = z.infer<typeof tempUploadSchema>;
export type Metadata = z.infer<typeof metadataSchema>;
export type Config = z.infer<typeof configSchema>;
