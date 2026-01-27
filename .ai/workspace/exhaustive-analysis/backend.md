# Exhaustive Project Analysis - Backend Plan

## Summary
> Implement synchronous project analysis endpoint that spawns Python child process to perform exhaustive analysis on existing projects, returning results when complete.

## Checklist
- [x] Add Python to Dockerfile | Context: Analysis requires Python runtime in container | AC: Python 3.11+ installed and accessible via `python3` command
- [x] Create Python analysis script | Context: Dummy implementation to validate architecture | AC: `scripts/analyze_project.py` accepts project ID, returns JSON result
- [x] Define Analysis domain errors | Context: Handle Python execution failures explicitly | AC: AnalysisError types cover all failure scenarios (not found, execution, timeout)
- [x] Create AnalysisExecutor port | Context: Decouple domain from Python implementation | AC: Port interface defines contract for executing analysis
- [x] Implement PythonAnalysisAdapter | Context: Spawn child process and handle I/O | AC: Adapter spawns Python, captures stdout/stderr, returns Either<Error, AnalysisResult>
- [x] Build AnalyzeProjectUseCase | Context: Orchestrate validation and execution | AC: UseCase validates project exists, executes analysis, returns Either
- [x] Add POST /projects/:id/analysis endpoint | Context: Expose analysis to HTTP clients | AC: Controller handles request, waits for completion, returns result/error
- [x] Wire dependencies in AnalyzesModule | Context: Configure IoC container | AC: All providers registered, endpoint accessible

## Plan

### Domain Layer

**Analysis.ts** (Value Object)
- AnalysisResult value object with:
  - projectId: ProjectId
  - executedAt: Date
  - duration: number (ms)
  - output: Record<string, unknown>
- Static factory: `Analysis.fromPythonOutput(projectId, output)`
- Returns Either<InvalidAnalysisOutputError, Analysis>

**errors/AnalysisError.ts**
- ProjectNotFoundError
- AnalysisExecutionError (Python process failed)
- AnalysisTimeoutError
- InvalidAnalysisOutputError (malformed JSON)

**ports/AnalysisExecutor.ts**
```typescript
interface AnalysisExecutor {
  execute(projectId: ProjectId): Promise<Either<AnalysisExecutionError, string>>
}
```

### Application Layer

**AnalyzeProjectCommand.ts**
```typescript
interface AnalyzeProjectCommand {
  projectId: string
}
```

**AnalyzeProjectUseCase.ts**
- Inject ProjectRepository and AnalysisExecutor
- Validate project exists (call repository.findById)
- Execute analysis via port
- Parse output into Analysis value object
- Return Either<AnalyzeProjectError, Analysis>

### Infrastructure Layer

**PythonAnalysisAdapter.ts**
- Implements AnalysisExecutor port
- Constructor accepts scriptPath and timeout (default 30s)
- `execute()`:
  - Spawn child_process with: `python3 {scriptPath} {projectId}`
  - Collect stdout chunks
  - Handle stderr for errors
  - Set timeout timer
  - Return Either<AnalysisExecutionError, string>

**ProjectController.ts** (update)
- Add method:
```typescript
@Post(':id/analysis')
@HttpCode(200)
async analyze(@Param('id') id: string): Promise<any>
```
- Call AnalyzeProjectUseCase
- Map errors to HTTP exceptions:
  - ProjectNotFoundError → 404
  - AnalysisTimeoutError → 504
  - AnalysisExecutionError → 500
  - InvalidAnalysisOutputError → 502
- Return analysis.toDTO()

**scripts/analyze_project.py** (new file)
```python
import sys
import json
from datetime import datetime

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Missing project ID"}), file=sys.stderr)
        sys.exit(1)
    
    project_id = sys.argv[1]
    
    # Dummy analysis result
    result = {
        "projectId": project_id,
        "status": "completed",
        "metrics": {
            "totalDataPoints": 100,
            "averageValue": 42.5
        },
        "analyzedAt": datetime.utcnow().isoformat()
    }
    
    print(json.dumps(result))

if __name__ == "__main__":
    main()
```

**AnalyzesModule.ts** (update)
- Add PythonAnalysisAdapter provider:
```typescript
{
  provide: 'AnalysisExecutor',
  useValue: new PythonAnalysisAdapter(
    './scripts/analyze_project.py',
    30000
  )
}
```
- Add AnalyzeProjectUseCase provider with factory

**Dockerfile** (update)
- Add to runtime stage after line 21:
```dockerfile
# Install Python for analysis scripts
RUN apk add --no-cache python3 py3-pip
```
- Copy scripts directory:
```dockerfile
COPY --from=builder /app/packages/analyzes/scripts ./scripts
```

### ProjectRepository Port Extension
- Add method: `findById(id: ProjectId): Promise<Either<Error, Project>>`
- Implement in FileSystemProjectAdapter:
  - Check if directory exists
  - Read config.json and metrics.csv
  - Reconstruct Project entity
  - Return Either<ProjectNotFoundError, Project>

### Testing Strategy

**AnalyzeProjectUseCase.test.ts**
- Given valid project ID, When analysis succeeds, Then returns Analysis
- Given invalid project ID, When executed, Then returns ProjectNotFoundError
- Given Python timeout, When executed, Then returns AnalysisTimeoutError
- Given malformed output, When parsing, Then returns InvalidAnalysisOutputError

**PythonAnalysisAdapter.test.ts** (integration)
- Given valid script, When executed, Then captures stdout as JSON string
- Given script stderr output, When executed, Then returns AnalysisExecutionError
- Given long-running script, When timeout reached, Then kills process and returns error

**integration.test.ts** (update)
- POST /projects/:id/analysis with existing project returns 200 + result
- POST /projects/:id/analysis with invalid ID returns 404
- POST /projects/:id/analysis waits for completion (verify synchronous)
