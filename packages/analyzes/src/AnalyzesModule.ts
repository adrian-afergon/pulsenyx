import { Module } from "@nestjs/common";
import type { ProjectRepository } from "./domain/ports/ProjectRepository.js";
import { CreateProjectUseCase } from "./application/CreateProjectUseCase.js";
import { FileSystemProjectAdapter } from "./infrastructure/FileSystemProjectAdapter.js";
import { HealthController } from "./infrastructure/HealthController.js";
import { ProjectController } from "./infrastructure/ProjectController.js";

/**
 * AnalyzesModule
 * NestJS module for project management with IoC container configuration
 */
@Module({
  controllers: [ProjectController, HealthController],
  providers: [
    {
      provide: "ProjectRepository",
      useValue: new FileSystemProjectAdapter(process.env.STORAGE_PATH || "./data"),
    },
    {
      provide: CreateProjectUseCase,
      useFactory: (repository: ProjectRepository) => new CreateProjectUseCase(repository),
      inject: ["ProjectRepository"],
    },
  ],
})
export class AnalyzesModule { }
