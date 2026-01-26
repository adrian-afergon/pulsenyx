/**
 * Project aggregate root
 * Represents a project with metadata, coordinates, and metrics
 */
import type { Coordinates } from "./Coordinates";
import type { Metrics, MetricsData } from "./Metrics";
import type { ProjectId } from "./ProjectId";

export class Project {
  readonly id: ProjectId;
  readonly name: string;
  readonly description: string;
  readonly coordinates: Coordinates;
  readonly metrics: Metrics;
  readonly createdAt: Date;

  constructor(
    id: ProjectId,
    name: string,
    description: string,
    coordinates: Coordinates,
    metrics: Metrics,
    createdAt: Date = new Date()
  ) {
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      throw new Error("Project name must be a non-empty string");
    }
    if (!description || typeof description !== "string" || description.trim().length === 0) {
      throw new Error("Project description must be a non-empty string");
    }

    this.id = id;
    this.name = name.trim();
    this.description = description.trim();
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
  ): Project {
    return new Project(id, name, description, coordinates, metrics, createdAt);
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
