import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import type { CreateProjectCommand } from "@/application/CreateProjectCommand";
import type { CreateProjectUseCase } from "@/application/CreateProjectUseCase";
import type { Project } from "@/domain/Project";
import type { Either } from "@/infrastructure/shared/Either";
import { Either as EitherModule } from "@/infrastructure/shared/Either";

/**
 * ProjectController
 * REST API endpoints for project management
 */
@Controller("project")
export class ProjectController {
  constructor(private readonly createProjectUseCase: CreateProjectUseCase) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() command: CreateProjectCommand): Promise<any> {
    const result: Either<Error, Project> = await this.createProjectUseCase.execute(command);

    if (result.isLeft()) {
      const error = result.value;
      // Determine appropriate HTTP status based on error type
      const statusCode = error.message.includes("Invalid coordinates")
        ? HttpStatus.BAD_REQUEST
        : HttpStatus.INTERNAL_SERVER_ERROR;

      throw {
        statusCode,
        message: error.message,
        error: error.name,
      };
    }

    const project = result.value;
    return {
      statusCode: HttpStatus.CREATED,
      data: project.toDTO(),
      message: "Project created successfully",
    };
  }
}
