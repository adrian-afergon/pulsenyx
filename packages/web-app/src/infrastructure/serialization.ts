/**
 * Serialization utilities for Server Actions
 * Converts non-serializable types (Either, Error, classes) to plain JSON objects
 */

import type { Either } from "./Either";

/**
 * Serialized result format for Server Actions
 * Replaces Either monad with plain object structure
 */
export interface SerializedResult<A> {
  success: boolean;
  data?: A;
  error?: SerializedError;
}

/**
 * Serialized error format
 * Error objects are not serializable by Next.js, so we extract message and name
 */
export interface SerializedError {
  message: string;
  name: string;
}

/**
 * Converts an Error object to a serializable plain object
 */
export function serializeError(error: unknown): SerializedError {
  if (error instanceof Error) {
    return {
      message: error.message,
      name: error.name,
    };
  }
  return {
    message: String(error),
    name: "UnknownError",
  };
}

/**
 * Converts Either<Error, A> to SerializedResult<A>
 * Handles both success (Right) and failure (Left) cases
 */
export function serializeEither<A>(either: Either<Error, A>): SerializedResult<A> {
  if (either.isLeft()) {
    return {
      success: false,
      error: serializeError(either.value),
    };
  }

  return {
    success: true,
    data: either.value,
  };
}
