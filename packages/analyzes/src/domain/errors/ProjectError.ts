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

export type ProjectDomainError = InvalidCoordinatesError | ProjectCreationError;

/**
 * Type guard to check if error is a ProjectDomainError
 */
export function isProjectDomainError(error: unknown): error is ProjectDomainError {
  return error instanceof InvalidCoordinatesError || error instanceof ProjectCreationError;
}
