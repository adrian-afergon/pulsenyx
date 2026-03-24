# @pulsenyx/analyzes

NestJS REST API for creating projects and running environmental analysis. Port 3001.

## Endpoints

- `POST /project` — creates a project
- `POST /project/:id/analysis` — runs analysis on an existing project
- `GET /health` — health check

## Hexagonal Architecture

```
domain/         → entities (Project, Analysis, Coordinates, Metrics, ProjectId)
                → ports: ProjectRepository, AnalysisExecutor
application/    → use cases: CreateProjectUseCase, AnalyzeProjectUseCase
infrastructure/ → adapters: FileSystemProjectAdapter, PythonAnalysisAdapter
                → controllers: ProjectController, HealthController
                → Either monad: infrastructure/shared/Either.ts
```

## Key Patterns

- **Either monad** for all error handling (`infrastructure/shared/Either.ts`) — custom implementation, not a library
- **Private constructors + `create()` factory** on all domain objects — return `Either`, do not throw exceptions
- **Manual NestJS IoC**: wiring in `AnalyzesModule.ts` using `useFactory` + string tokens (`"ProjectRepository"`, `"AnalysisExecutor"`). Use cases and controllers use `@Inject('TokenName')`, not class-based injection.

## Persistence

Filesystem. Each project is a directory under `STORAGE_PATH` (default: `./data`):
```
data/<projectId>/config.json    # project metadata
data/<projectId>/metrics.csv    # metrics as key-value CSV
```

## Python Script

`scripts/analyze_project.py` is spawned as a child process from `PythonAnalysisAdapter`:
- Simulates analysis with a random 1-180 second sleep
- **Sleep is skipped when `VITEST=true`** (for tests)
- Returns JSON via stdout; errors via stderr
- 200 second timeout in the adapter
- Docker installs Python3 to make it available

## TypeScript Config

- Uses `NodeNext` module resolution → **imports require `.js` extension**
- `experimentalDecorators` + `emitDecoratorMetadata` enabled (NestJS requirement)
- `reflect-metadata` must be imported in `main.ts`

## Testing

- Unit tests in `__tests__/` subdirectories co-located with source
- Integration test at `src/__tests__/integration.test.ts` — creates and cleans up real filesystem directories
- Integration tests require Python3 in PATH

## Commands

```bash
npm run dev     # tsx watch mode
npm run test    # vitest run
npm run build   # tsc
```

## Environment Variables

- `PORT` — server port (default: 3001)
- `STORAGE_PATH` — persistence directory (default: `./data`)
