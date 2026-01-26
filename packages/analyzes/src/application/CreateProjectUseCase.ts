import cuid from "cuid";
import { Coordinates } from "@/domain/Coordinates";
import type {
  InvalidCoordinatesError,
  InvalidMetricsError,
  InvalidProjectDescriptionError,
  InvalidProjectIdError,
  InvalidProjectNameError,
  ProjectCreationError,
} from "@/domain/errors/ProjectError";
import { Metrics } from "@/domain/Metrics";
import { Project } from "@/domain/Project";
import { ProjectId } from "@/domain/ProjectId";
import type { ProjectRepository } from "@/domain/ports/ProjectRepository";
import type { Either } from "@/infrastructure/shared/Either";
import { Either as EitherModule } from "@/infrastructure/shared/Either";
import type { CreateProjectCommand } from "./CreateProjectCommand";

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
export class CreateProjectUseCase {
  constructor(private repository: ProjectRepository) {}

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
