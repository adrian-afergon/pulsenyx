import cuid from "cuid";
import { Coordinates } from "../domain/Coordinates.js";
import type {
  InvalidCoordinatesError,
  InvalidMetricsError,
  InvalidProjectDescriptionError,
  InvalidProjectIdError,
  InvalidProjectNameError,
  ProjectCreationError,
} from "../domain/errors/ProjectError.js";
import { Metrics } from "../domain/Metrics.js";
import { Project } from "../domain/Project.js";
import { ProjectId } from "../domain/ProjectId.js";
import type { ProjectRepository } from "../domain/ports/ProjectRepository.js";
import type { Either } from "../infrastructure/shared/Either.js";
import { Either as EitherModule } from "../infrastructure/shared/Either.js";
import type { CreateProjectCommand } from "./CreateProjectCommand.js";
import { Inject, Injectable } from "@nestjs/common";

type CreateProjectError =
  | InvalidCoordinatesError
  | InvalidMetricsError
  | InvalidProjectIdError
  | InvalidProjectNameError
  | InvalidProjectDescriptionError
  | ProjectCreationError;

/**
 * CreateProjectUseCase
 * Application layer orchestration for creating a new project
 */
@Injectable()
export class CreateProjectUseCase {
  constructor(@Inject('ProjectRepository') private repository: ProjectRepository) { }

  async execute(command: CreateProjectCommand): Promise<Either<CreateProjectError, Project>> {
    // Step 1: Validate coordinates
    const coordinatesResult = Coordinates.create(command.latitude, command.longitude);
    if (coordinatesResult.isLeft()) {
      return coordinatesResult as Either<CreateProjectError, never>;
    }
    const coordinates = coordinatesResult.value;

    // Step 2: Create metrics
    const metricsResult = Metrics.create(command.metrics);
    if (metricsResult.isLeft()) {
      return metricsResult as Either<CreateProjectError, never>;
    }
    const metrics = metricsResult.value;

    // Step 3: Generate unique ID
    const projectIdResult = ProjectId.create(cuid());
    if (projectIdResult.isLeft()) {
      return projectIdResult as Either<CreateProjectError, never>;
    }
    const projectId = projectIdResult.value;

    // Step 4: Create Project entity
    const projectResult = Project.create(
      projectId,
      command.name,
      command.description,
      coordinates,
      metrics
    );

    if (projectResult.isLeft()) {
      return projectResult as Either<CreateProjectError, never>;
    }
    const project = projectResult.value;

    // Step 5: Save to repository
    const saveResult = await this.repository.create(project);

    if (saveResult.isLeft()) {
      return saveResult as Either<CreateProjectError, never>;
    }

    return EitherModule.right(project);
  }
}
