import { Module } from "@nestjs/common";
import { join } from "path";
import { AnalyzeProjectUseCase } from "./application/AnalyzeProjectUseCase.js";
import { CreateProjectUseCase } from "./application/CreateProjectUseCase.js";
import type { AnalysisExecutor } from "./domain/ports/AnalysisExecutor.js";
import type { ProjectRepository } from "./domain/ports/ProjectRepository.js";
import { FileSystemProjectAdapter } from "./infrastructure/FileSystemProjectAdapter.js";
import { HealthController } from "./infrastructure/HealthController.js";
import { ProjectController } from "./infrastructure/ProjectController.js";
import { PythonAnalysisAdapter } from "./infrastructure/PythonAnalysisAdapter.js";

/**
 * AnalyzesModule
 * NestJS module for project management and analysis with IoC container configuration
 */
@Module({
  controllers: [ProjectController, HealthController],
  providers: [
    {
      provide: "ProjectRepository",
      useValue: new FileSystemProjectAdapter(process.env.STORAGE_PATH || "./data"),
    },
    {
      provide: "AnalysisExecutor",
      useValue: new PythonAnalysisAdapter(
        join(process.cwd(), "scripts/analyze_project.py"),
        200000 // 200 second timeout
      ),
    },
    {
      provide: CreateProjectUseCase,
      useFactory: (repository: ProjectRepository) => new CreateProjectUseCase(repository),
      inject: ["ProjectRepository"],
    },
    {
      provide: AnalyzeProjectUseCase,
      useFactory: (repository: ProjectRepository, executor: AnalysisExecutor) =>
        new AnalyzeProjectUseCase(repository, executor),
      inject: ["ProjectRepository", "AnalysisExecutor"],
    },
  ],
})
export class AnalyzesModule {}
