/**
 * ProjectId value object
 * Represents a unique project identifier
 */
export class ProjectId {
  readonly value: string;

  constructor(value: string) {
    if (!value || typeof value !== "string" || value.trim().length === 0) {
      throw new Error("ProjectId must be a non-empty string");
    }
    this.value = value.trim();
  }

  static create(value: string): ProjectId {
    return new ProjectId(value);
  }

  equals(other: ProjectId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
