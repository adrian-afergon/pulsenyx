import type { Either } from "@/infrastructure/Either";
import type { Place } from "../Place";

/**
 * AnalyzesService port interface
 * Defines the boundary for analyzes service operations following hexagonal architecture
 */
export interface AnalyzesService {
  createProject(place: Place, metricsData: string): Promise<Either<Error, void>>;
}
