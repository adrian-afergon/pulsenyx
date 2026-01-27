import { promises as fs } from "fs";
import { join } from "path";
import type { Project } from "../domain/Project.js";
import type { ProjectRepository } from "../domain/ports/ProjectRepository.js";
import type { Either } from "./shared/Either.js";
import { Either as EitherModule } from "./shared/Either.js";
import { Injectable } from "@nestjs/common";

/**
 * FileSystemProjectAdapter
 * Infrastructure adapter implementing ProjectRepository port
 * Persists projects as filesystem directories with JSON and CSV files
 */
@Injectable()
export class FileSystemProjectAdapter implements ProjectRepository {
  constructor(private readonly basePath: string = "./projects") { }

  async create(project: Project): Promise<Either<Error, void>> {
    try {
      const projectDir = join(this.basePath, project.id.value);

      // Create project directory
      await fs.mkdir(projectDir, { recursive: true });

      // Create config.json
      const configPath = join(projectDir, "config.json");
      const config = {
        id: project.id.value,
        name: project.name,
        description: project.description,
        coordinates: project.coordinates.toDTO(),
        createdAt: project.createdAt.toISOString(),
      };
      await fs.writeFile(configPath, JSON.stringify(config, null, 2));

      // Create metrics.csv
      const metricsPath = join(projectDir, "metrics.csv");
      const metricsData = project.metrics.toDTO();
      const headers = Object.keys(metricsData);
      const csvContent = [headers.join(","), headers.map((key) => metricsData[key]).join(",")].join(
        "\n"
      );
      await fs.writeFile(metricsPath, csvContent);

      return EitherModule.right(void 0);
    } catch (error) {
      return EitherModule.left(
        error instanceof Error ? error : new Error("Failed to create project in filesystem")
      );
    }
  }
}
