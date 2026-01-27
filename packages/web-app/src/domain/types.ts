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
