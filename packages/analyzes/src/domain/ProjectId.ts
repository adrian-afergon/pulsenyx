/**
 * ProjectId value object
 * Represents a unique project identifier
 */
import type { Either } from "../infrastructure/shared/Either.js";
import { Either as EitherModule } from "../infrastructure/shared/Either.js";
import { InvalidProjectIdError } from "./errors/ProjectError.js";

export class ProjectId {
  readonly value: string;

  private constructor(value: string) {
    this.value = value.trim();
  }

  static create(value: string): Either<InvalidProjectIdError, ProjectId> {
    if (!value || typeof value !== "string" || value.trim().length === 0) {
      return EitherModule.left(new InvalidProjectIdError());
    }
    return EitherModule.right(new ProjectId(value));
  }

  equals(other: ProjectId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
