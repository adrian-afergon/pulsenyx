/**
 * ProjectError domain errors
 * Explicit error types for project-related operations
 */

export class InvalidCoordinatesError extends Error {
  readonly kind = "InvalidCoordinatesError" as const;

  constructor(message: string = "Invalid coordinates") {
    super(message);
    this.name = "InvalidCoordinatesError";
  }
}

export class ProjectCreationError extends Error {
  readonly kind = "ProjectCreationError" as const;

  constructor(message: string = "Failed to create project") {
    super(message);
    this.name = "ProjectCreationError";
  }
}

export class InvalidProjectNameError extends Error {
  readonly kind = "InvalidProjectNameError" as const;

  constructor(message: string = "Project name must be a non-empty string") {
    super(message);
    this.name = "InvalidProjectNameError";
  }
}

export class InvalidProjectDescriptionError extends Error {
  readonly kind = "InvalidProjectDescriptionError" as const;

  constructor(message: string = "Project description must be a non-empty string") {
    super(message);
    this.name = "InvalidProjectDescriptionError";
  }
}

export class InvalidProjectIdError extends Error {
  readonly kind = "InvalidProjectIdError" as const;

  constructor(message: string = "ProjectId must be a non-empty string") {
    super(message);
    this.name = "InvalidProjectIdError";
  }
}

export class InvalidMetricsError extends Error {
  readonly kind = "InvalidMetricsError" as const;

  constructor(message: string = "Metrics data must be a non-empty object") {
    super(message);
    this.name = "InvalidMetricsError";
  }
}

export type ProjectDomainError =
  | InvalidCoordinatesError
  | ProjectCreationError
  | InvalidProjectNameError
  | InvalidProjectDescriptionError
  | InvalidProjectIdError
  | InvalidMetricsError;

/**
 * Type guard to check if error is a ProjectDomainError
 */
export function isProjectDomainError(error: unknown): error is ProjectDomainError {
  return (
    error instanceof InvalidCoordinatesError ||
    error instanceof ProjectCreationError ||
    error instanceof InvalidProjectNameError ||
    error instanceof InvalidProjectDescriptionError ||
    error instanceof InvalidProjectIdError ||
    error instanceof InvalidMetricsError
  );
}
