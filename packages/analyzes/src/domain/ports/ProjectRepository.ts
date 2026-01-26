import type { Either } from "@/infrastructure/shared/Either";
import type { Project } from "../Project";

/**
 * ProjectRepository port interface
 * Defines the boundary for project data access and persistence
 */
export interface ProjectRepository {
  create(project: Project): Promise<Either<Error, void>>;
}
