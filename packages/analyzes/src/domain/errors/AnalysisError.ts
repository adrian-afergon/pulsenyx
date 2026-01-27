/**
 * AnalysisError domain errors
 * Explicit error types for analysis-related operations
 */

export class ProjectNotFoundError extends Error {
  readonly kind = "ProjectNotFoundError" as const;

  constructor(message: string = "Project not found") {
    super(message);
    this.name = "ProjectNotFoundError";
  }
}

export class AnalysisExecutionError extends Error {
  readonly kind = "AnalysisExecutionError" as const;

  constructor(message: string = "Failed to execute analysis") {
    super(message);
    this.name = "AnalysisExecutionError";
  }
}

export class AnalysisTimeoutError extends Error {
  readonly kind = "AnalysisTimeoutError" as const;

  constructor(message: string = "Analysis execution timeout") {
    super(message);
    this.name = "AnalysisTimeoutError";
  }
}

export class InvalidAnalysisOutputError extends Error {
  readonly kind = "InvalidAnalysisOutputError" as const;

  constructor(message: string = "Invalid analysis output") {
    super(message);
    this.name = "InvalidAnalysisOutputError";
  }
}

export type AnalysisDomainError =
  | ProjectNotFoundError
  | AnalysisExecutionError
  | AnalysisTimeoutError
  | InvalidAnalysisOutputError;

/**
 * Type guard to check if error is an AnalysisDomainError
 */
export function isAnalysisDomainError(error: unknown): error is AnalysisDomainError {
  return (
    error instanceof ProjectNotFoundError ||
    error instanceof AnalysisExecutionError ||
    error instanceof AnalysisTimeoutError ||
    error instanceof InvalidAnalysisOutputError
  );
}
