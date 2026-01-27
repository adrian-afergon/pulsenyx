import type { Either } from "../../infrastructure/shared/Either.js";
import type { Project } from "../Project.js";
import type { ProjectId } from "../ProjectId.js";

/**
 * ProjectRepository port interface
 * Defines the boundary for project data access and persistence
 */
export interface ProjectRepository {
  create(project: Project): Promise<Either<Error, void>>;
  findById(id: ProjectId): Promise<Either<Error, Project>>;
}
