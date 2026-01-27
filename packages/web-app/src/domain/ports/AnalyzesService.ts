import type { Either } from "@/infrastructure/Either";
import type { AnalyzesError } from "../errors/AnalyzesError";
import type { Place } from "../Place";
import type { AnalysisResult } from "../types";

/**
 * AnalyzesService port interface
 * Defines the boundary for analyzes service operations following hexagonal architecture
 */
export interface AnalyzesService {
  createProject(place: Place, metricsData: string): Promise<Either<Error, void>>;
  runAnalysis(projectId: string): Promise<Either<AnalyzesError, AnalysisResult>>;
}
