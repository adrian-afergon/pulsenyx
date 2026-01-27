import { Injectable } from "@nestjs/common";
import { spawn } from "child_process";
import { AnalysisExecutionError, AnalysisTimeoutError } from "../domain/errors/AnalysisError.js";
import type { ProjectId } from "../domain/ProjectId.js";
import type { AnalysisExecutor } from "../domain/ports/AnalysisExecutor.js";
import type { Either } from "./shared/Either.js";
import { Either as EitherModule } from "./shared/Either.js";

/**
 * PythonAnalysisAdapter
 * Infrastructure adapter implementing AnalysisExecutor port
 * Spawns Python child process to execute analysis
 */
@Injectable()
export class PythonAnalysisAdapter implements AnalysisExecutor {
  constructor(
    private readonly scriptPath: string,
    private readonly timeout: number = 30000 // 30 seconds default
  ) {}

  async execute(
    projectId: ProjectId
  ): Promise<Either<AnalysisExecutionError | AnalysisTimeoutError, string>> {
    return new Promise((resolve) => {
      let timeoutHandle: NodeJS.Timeout | null = null;
      let stdout = "";
      let stderr = "";
      let processKilled = false;

      try {
        const process = spawn("python3", [this.scriptPath, projectId.value], {
          timeout: this.timeout,
        });

        // Set timeout timer
        timeoutHandle = setTimeout(() => {
          processKilled = true;
          process.kill();
          resolve(
            EitherModule.left(
              new AnalysisTimeoutError(`Analysis execution exceeded timeout of ${this.timeout}ms`)
            )
          );
        }, this.timeout);

        process.stdout.on("data", (data: Buffer) => {
          stdout += data.toString();
        });

        process.stderr.on("data", (data: Buffer) => {
          stderr += data.toString();
        });

        process.on("close", (code: number) => {
          if (timeoutHandle) {
            clearTimeout(timeoutHandle);
          }

          if (processKilled) {
            return; // Already resolved by timeout
          }

          if (code !== 0) {
            resolve(
              EitherModule.left(
                new AnalysisExecutionError(
                  `Python process exited with code ${code}. Error: ${stderr || "Unknown error"}`
                )
              )
            );
          } else if (!stdout) {
            resolve(
              EitherModule.left(new AnalysisExecutionError("Python process produced no output"))
            );
          } else {
            resolve(EitherModule.right(stdout.trim()));
          }
        });

        process.on("error", (error: Error) => {
          if (timeoutHandle) {
            clearTimeout(timeoutHandle);
          }

          resolve(
            EitherModule.left(
              new AnalysisExecutionError(`Failed to spawn Python process: ${error.message}`)
            )
          );
        });
      } catch (error) {
        if (timeoutHandle) {
          clearTimeout(timeoutHandle);
        }

        resolve(
          EitherModule.left(
            new AnalysisExecutionError(
              `Unexpected error: ${error instanceof Error ? error.message : "Unknown error"}`
            )
          )
        );
      }
    });
  }
}
