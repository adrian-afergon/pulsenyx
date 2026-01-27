/**
 * Analysis value object
 * Represents the result of a project analysis
 */
import type { Either } from "../infrastructure/shared/Either.js";
import { Either as EitherModule } from "../infrastructure/shared/Either.js";
import { InvalidAnalysisOutputError } from "./errors/AnalysisError.js";
import type { ProjectId } from "./ProjectId.js";

export class Analysis {
  readonly projectId: ProjectId;
  readonly executedAt: Date;
  readonly duration: number; // milliseconds
  readonly output: Record<string, unknown>;

  private constructor(
    projectId: ProjectId,
    executedAt: Date,
    duration: number,
    output: Record<string, unknown>
  ) {
    this.projectId = projectId;
    this.executedAt = executedAt;
    this.duration = duration;
    this.output = output;
  }

  static create(
    projectId: ProjectId,
    executedAt: Date,
    duration: number,
    output: Record<string, unknown>
  ): Either<InvalidAnalysisOutputError, Analysis> {
    if (!output || typeof output !== "object" || Array.isArray(output)) {
      return EitherModule.left(
        new InvalidAnalysisOutputError("Analysis output must be a non-null object")
      );
    }

    return EitherModule.right(new Analysis(projectId, executedAt, duration, output));
  }

  static fromPythonOutput(
    projectId: ProjectId,
    jsonString: string
  ): Either<InvalidAnalysisOutputError, Analysis> {
    try {
      const output = JSON.parse(jsonString) as Record<string, unknown>;

      if (!output || typeof output !== "object" || Array.isArray(output)) {
        return EitherModule.left(
          new InvalidAnalysisOutputError("Analysis output must be a non-null object")
        );
      }

      const executedAt = new Date();
      const duration = 0; // Duration will be calculated by adapter

      return Analysis.create(projectId, executedAt, duration, output);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      const detailedMessage = `Failed to parse analysis output: ${errorMessage}. Raw output (first 500 chars): ${jsonString.substring(0, 500)}`;
      return EitherModule.left(new InvalidAnalysisOutputError(detailedMessage));
    }
  }

  toDTO() {
    return {
      projectId: this.projectId.value,
      executedAt: this.executedAt.toISOString(),
      duration: this.duration,
      output: this.output,
    };
  }
}
