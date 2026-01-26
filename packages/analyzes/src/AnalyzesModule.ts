import { Module } from "@nestjs/common";
import { CreateProjectUseCase } from "./application/CreateProjectUseCase";
import { FileSystemProjectAdapter } from "./infrastructure/FileSystemProjectAdapter";
import { ProjectController } from "./infrastructure/ProjectController";

/**
 * AnalyzesModule
 * NestJS module for project management with IoC container configuration
 */
@Module({
  controllers: [ProjectController],
  providers: [
    {
      provide: "ProjectRepository",
      useValue: new FileSystemProjectAdapter("./projects"),
    },
    {
      provide: CreateProjectUseCase,
      useFactory: (repository: any) => new CreateProjectUseCase(repository),
      inject: ["ProjectRepository"],
    },
  ],
})
export class AnalyzesModule {}
