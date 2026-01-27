/**
 * AnalyzesError types
 * Explicit domain error handling for analyzes operations
 */

export class AnalyzesNetworkError extends Error {
  readonly kind = "AnalyzesNetworkError" as const;

  constructor(
    message: string = "Analyzes network error occurred",
    readonly originalError?: Error
  ) {
    super(message);
    this.name = "AnalyzesNetworkError";
  }
}

export class AnalyzesTimeout extends Error {
  readonly kind = "AnalyzesTimeout" as const;

  constructor(message: string = "Analyzes service request timed out") {
    super(message);
    this.name = "AnalyzesTimeout";
  }
}

export class AnalyzesServerError extends Error {
  readonly kind = "AnalyzesServerError" as const;

  constructor(
    message: string = "Analyzes server returned an error",
    readonly statusCode: number = 500
  ) {
    super(message);
    this.name = "AnalyzesServerError";
  }
}

export class AnalyzesValidationError extends Error {
  readonly kind = "AnalyzesValidationError" as const;

  constructor(message: string = "Analyzes validation error occurred") {
    super(message);
    this.name = "AnalyzesValidationError";
  }
}

export type AnalyzesError =
  | AnalyzesNetworkError
  | AnalyzesTimeout
  | AnalyzesServerError
  | AnalyzesValidationError;

/**
 * Type guard to check if error is an AnalyzesError
 */
export function isAnalyzesError(error: unknown): error is AnalyzesError {
  return (
    error instanceof AnalyzesNetworkError ||
    error instanceof AnalyzesTimeout ||
    error instanceof AnalyzesServerError ||
    error instanceof AnalyzesValidationError
  );
}
