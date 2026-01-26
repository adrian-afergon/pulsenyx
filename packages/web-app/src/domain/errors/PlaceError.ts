/**
 * PlaceError domain errors
 * Explicit error types for place-related operations
 */

export class PlaceNotFoundError extends Error {
  readonly kind = "PlaceNotFoundError" as const;

  constructor(message: string = "Place not found") {
    super(message);
    this.name = "PlaceNotFoundError";
  }
}

export class UnauthorizedAccessError extends Error {
  readonly kind = "UnauthorizedAccessError" as const;

  constructor(message: string = "Unauthorized access to place") {
    super(message);
    this.name = "UnauthorizedAccessError";
  }
}

export type PlaceError = PlaceNotFoundError | UnauthorizedAccessError;

/**
 * Type guard to check if error is a PlaceError
 */
export function isPlaceError(error: unknown): error is PlaceError {
  return error instanceof PlaceNotFoundError || error instanceof UnauthorizedAccessError;
}
