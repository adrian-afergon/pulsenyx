import type { Either } from "../../infrastructure/shared/Either.js";
import type { AnalysisExecutionError, AnalysisTimeoutError } from "../errors/AnalysisError.js";
import type { ProjectId } from "../ProjectId.js";

/**
 * AnalysisExecutor port interface
 * Defines the boundary for executing project analysis via external process
 */
export interface AnalysisExecutor {
  execute(
    projectId: ProjectId
  ): Promise<Either<AnalysisExecutionError | AnalysisTimeoutError, string>>;
}
