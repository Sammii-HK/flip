import { z } from "zod";

export const createFlagSchema = z.object({
  key: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9-]+$/, "Lowercase alphanumeric and hyphens only"),
  name: z.string().trim().min(1).max(200),
  description: z.string().max(1000).optional(),
});

export const createExperimentSchema = z.object({
  key: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(1).max(200),
  description: z.string().max(1000).optional(),
  goalEvent: z.string().trim().min(1).max(200),
  variants: z
    .array(
      z.object({
        key: z.string().trim().min(1).max(200),
        name: z.string().trim().min(1).max(200),
        weight: z.number().int().min(1).max(100),
      }),
    )
    .min(2)
    .max(8)
    .refine(
      (values) =>
        new Set(values.map((value) => value.key)).size === values.length,
      "Variant keys must be distinct",
    )
    .refine(
      (values) => values.reduce((sum, value) => sum + value.weight, 0) === 100,
      "Weights must total100",
    ),
});

export const decideSchema = z.object({
  flagKey: z.string().trim().min(1).max(200),
  visitorId: z.string().min(1).max(200).optional(),
});

export const trackSchema = z.object({
  experimentKey: z.string().trim().min(1).max(200),
  visitorId: z.string().trim().min(1).max(200),
  variantKey: z.string().trim().min(1).max(200),
  eventName: z.string().trim().min(1).max(200),
  metadata: z.record(z.string(), z.unknown()).optional(),
});
