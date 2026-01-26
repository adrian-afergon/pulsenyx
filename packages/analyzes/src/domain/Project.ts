/**
 * Project aggregate root
 * Represents a project with metadata, coordinates, and metrics
 */
import type { Either } from "../infrastructure/shared/Either.js";
import { Either as EitherModule } from "../infrastructure/shared/Either.js";
import type { Coordinates } from "./Coordinates.js";
import { InvalidProjectDescriptionError, InvalidProjectNameError } from "./errors/ProjectError.js";
import type { Metrics, MetricsData } from "./Metrics.js";
import type { ProjectId } from "./ProjectId.js";

export class Project {
  readonly id: ProjectId;
  readonly name: string;
  readonly description: string;
  readonly coordinates: Coordinates;
  readonly metrics: Metrics;
  readonly createdAt: Date;

  private constructor(
    id: ProjectId,
    name: string,
    description: string,
    coordinates: Coordinates,
    metrics: Metrics,
    createdAt: Date = new Date()
  ) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.coordinates = coordinates;
    this.metrics = metrics;
    this.createdAt = createdAt;
  }

  static create(
    id: ProjectId,
    name: string,
    description: string,
    coordinates: Coordinates,
    metrics: Metrics,
    createdAt?: Date
  ): Either<InvalidProjectNameError | InvalidProjectDescriptionError, Project> {
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return EitherModule.left(new InvalidProjectNameError());
    }
    if (!description || typeof description !== "string" || description.trim().length === 0) {
      return EitherModule.left(new InvalidProjectDescriptionError());
    }

    return EitherModule.right(
      new Project(id, name.trim(), description.trim(), coordinates, metrics, createdAt)
    );
  }

  toDTO() {
    return {
      id: this.id.value,
      name: this.name,
      description: this.description,
      coordinates: this.coordinates.toDTO(),
      metrics: this.metrics.toDTO(),
      createdAt: this.createdAt.toISOString(),
    };
  }
}
