import { z } from "zod";
import { PlaceVisibility } from "@/domain/PlaceVisibility";

/**
 * Zod schema for creating a place
 * Validates input data with type-safe constraints
 */
export const CreatePlaceSchema = z.object({
  name: z
    .string()
    .min(1, "Place name is required")
    .max(100, "Place name cannot exceed 100 characters"),
  description: z
    .string()
    .min(1, "Description is required")
    .max(500, "Description cannot exceed 500 characters"),
  latitude: z
    .number()
    .min(-90, "Latitude must be between -90 and 90")
    .max(90, "Latitude must be between -90 and 90"),
  longitude: z
    .number()
    .min(-180, "Longitude must be between -180 and 180")
    .max(180, "Longitude must be between -180 and 180"),
  visibility: z.enum([PlaceVisibility.PUBLIC, PlaceVisibility.PRIVATE]),
});

export type CreatePlaceInput = z.infer<typeof CreatePlaceSchema>;
