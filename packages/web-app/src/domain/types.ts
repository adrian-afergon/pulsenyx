/**
 * Domain DTO Types
 * Data Transfer Objects for serializing domain entities
 */

/**
 * PlaceDTO - Serializable representation of Place entity
 * Used in Server Actions for Next.js serialization compatibility
 */
export interface PlaceDTO {
  id: string;
  name: string;
  description: string;
  status: "ACTIVE" | "INACTIVE" | "WARNING" | "OBTAINING_METRICS" | "PROJECT_CREATION_FAILED";
  visibility: "PUBLIC" | "PRIVATE";
  coordinates: {
    latitude: number;
    longitude: number;
  };
  metricsData?: string | null;
}

/**
 * AnalysisResult - Discriminated union representing the outcome of project analysis
 * Success case: contains output and optional metadata
 * Error case: contains error message and optional code
 */
export type AnalysisResult =
  | { status: "success"; output: string; metadata?: Record<string, unknown> }
  | { status: "error"; message: string; code?: string };
