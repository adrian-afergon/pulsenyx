import type { Either } from "@/infrastructure/Either";

/**
 * MetricsRepository port interface
 * Defines the boundary for metrics data access following hexagonal architecture
 */
export interface MetricsRepository {
  getMetricsForPlace(placeId: string): Promise<Either<Error, string>>;
}
