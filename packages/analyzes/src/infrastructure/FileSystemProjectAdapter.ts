import { Injectable } from "@nestjs/common";
import { promises as fs } from "fs";
import { join } from "path";
import { Coordinates } from "../domain/Coordinates.js";
import { ProjectNotFoundError } from "../domain/errors/AnalysisError.js";
import { Metrics } from "../domain/Metrics.js";
import { Project } from "../domain/Project.js";
import type { ProjectId } from "../domain/ProjectId.js";
import type { ProjectRepository } from "../domain/ports/ProjectRepository.js";
import type { Either } from "./shared/Either.js";
import { Either as EitherModule } from "./shared/Either.js";

/**
 * FileSystemProjectAdapter
 * Infrastructure adapter implementing ProjectRepository port
 * Persists projects as filesystem directories with JSON and CSV files
 */
@Injectable()
export class FileSystemProjectAdapter implements ProjectRepository {
  constructor(private readonly basePath: string = "./projects") {}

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

  async findById(id: ProjectId): Promise<Either<Error, Project>> {
    try {
      const projectDir = join(this.basePath, id.value);

      // Check if directory exists
      try {
        await fs.access(projectDir);
      } catch {
        return EitherModule.left(new ProjectNotFoundError(`Project with ID ${id.value} not found`));
      }

      // Read config.json
      const configPath = join(projectDir, "config.json");
      const configContent = await fs.readFile(configPath, "utf-8");
      const config = JSON.parse(configContent);

      // Reconstruct Coordinates
      const coordinatesResult = Coordinates.create(
        config.coordinates.latitude,
        config.coordinates.longitude
      );
      if (coordinatesResult.isLeft()) {
        return EitherModule.left(coordinatesResult.value);
      }
      const coordinates = coordinatesResult.value;

      // Read metrics.csv if it exists
      const metricsPath = join(projectDir, "metrics.csv");
      let metrics = null;
      try {
        const metricsContent = await fs.readFile(metricsPath, "utf-8");
        const lines = metricsContent.trim().split("\n");
        if (lines.length >= 2) {
          const headers = lines[0].split(",");
          const values = lines[1].split(",");
          const metricsRecord: Record<string, number | string> = {};
          headers.forEach((header, index) => {
            const value = values[index];
            metricsRecord[header] = isNaN(Number(value)) ? value : Number(value);
          });

          const metricsResult = Metrics.create(metricsRecord);
          if (metricsResult.isRight()) {
            metrics = metricsResult.value;
          }
        }
      } catch {
        // If metrics.csv doesn't exist or can't be parsed, use fallback
      }

      // Fallback: create minimal metrics if no CSV exists
      if (!metrics) {
        const metricsResult = Metrics.create({ timestamp: new Date().toISOString() });
        if (metricsResult.isLeft()) {
          return EitherModule.left(metricsResult.value);
        }
        metrics = metricsResult.value;
      }

      const projectResult = Project.create(
        id,
        config.name,
        config.description,
        coordinates,
        metrics,
        new Date(config.createdAt)
      );

      return projectResult;
    } catch (error) {
      return EitherModule.left(
        error instanceof Error ? error : new Error("Failed to retrieve project from filesystem")
      );
    }
  }
}
