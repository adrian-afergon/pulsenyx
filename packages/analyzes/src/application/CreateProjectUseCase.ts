import cuid from "cuid";
import { Coordinates } from "@/domain/Coordinates";
import { InvalidCoordinatesError } from "@/domain/errors/ProjectError";
import { Metrics } from "@/domain/Metrics";
import { Project } from "@/domain/Project";
import { ProjectId } from "@/domain/ProjectId";
import type { ProjectRepository } from "@/domain/ports/ProjectRepository";
import type { Either } from "@/infrastructure/shared/Either";
import { Either as EitherModule } from "@/infrastructure/shared/Either";
import type { CreateProjectCommand } from "./CreateProjectCommand";

/**
 * CreateProjectUseCase
 * Application layer orchestration for creating a new project
 */
export class CreateProjectUseCase {
  constructor(private repository: ProjectRepository) {}

  async execute(command: CreateProjectCommand): Promise<Either<Error, Project>> {
    try {
      // Validate coordinates using Coordinates domain object
      const coordinates = Coordinates.create(command.latitude, command.longitude);

      // Create metrics from input data
      const metrics = Metrics.create(command.metrics);

      // Generate unique ID
      const projectId = ProjectId.create(cuid());

      // Create Project entity
      const project = Project.create(
        projectId,
        command.name,
        command.description,
        coordinates,
        metrics
      );

      // Save to repository
      const saveResult = await this.repository.create(project);

      if (saveResult.isLeft()) {
        return EitherModule.left(saveResult.value);
      }

      return EitherModule.right(project);
    } catch (error) {
      if (error instanceof Error && error.message.includes("Latitude")) {
        return EitherModule.left(new InvalidCoordinatesError((error as Error).message));
      }
      if (error instanceof Error && error.message.includes("Longitude")) {
        return EitherModule.left(new InvalidCoordinatesError((error as Error).message));
      }
      return EitherModule.left(
        error instanceof Error ? error : new Error("Failed to create project")
      );
    }
  }
}
