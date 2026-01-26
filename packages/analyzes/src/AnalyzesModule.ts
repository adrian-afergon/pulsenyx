import { Module } from "@nestjs/common";
import type { ProjectRepository } from "@/domain/ports/ProjectRepository";
import { CreateProjectUseCase } from "./application/CreateProjectUseCase";
import { FileSystemProjectAdapter } from "./infrastructure/FileSystemProjectAdapter";
import { HealthController } from "./infrastructure/HealthController";
import { ProjectController } from "./infrastructure/ProjectController";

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
export class AnalyzesModule {}
