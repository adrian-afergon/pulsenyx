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
  status: "active" | "inactive" | "warning" | "obtaining_metrics";
  visibility: "PUBLIC" | "PRIVATE";
  coordinates: {
    latitude: number;
    longitude: number;
  };
  metricsData?: string | null;
}
