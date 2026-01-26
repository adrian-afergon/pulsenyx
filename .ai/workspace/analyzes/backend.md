# Analyzes Package - Backend Plan

## Summary
> Create `@pulsenyx/analyzes` NestJS service implementing hexagonal architecture
> for project creation simulation with filesystem-based persistence.

## Checklist
- [x] Scaffold package | Context: new NestJS package in monorepo | AC:
  package runs with `npm run dev -w @pulsenyx/analyzes`
- [x] Define domain entities | Context: Project aggregate with Value Objects |
  AC: ProjectId, Coordinates, Metrics types with validation
- [x] Create application port | Context: repository abstraction for hexagonal
  arch | AC: ProjectRepository interface in domain layer
- [x] Implement CreateProjectUseCase | Context: orchestrates business logic |
  AC: returns Either<DomainError, Project>, validates coordinates
- [x] Build FileSystemProjectAdapter | Context: infrastructure persistence |
  AC: creates dir, config.json, metrics.csv per project
- [x] Create NestJS controller | Context: REST API endpoint | AC: POST
  /project accepts payload, returns 201 or error
- [x] Wire dependencies with IoC | Context: NestJS DI container | AC:
  providers configured, adapter injected into use case
- [x] Add integration tests | Context: verify full flow | AC: test creates
  files, validates business rules via API

## Plan
Domain → ProjectAggregate → define with ProjectId, Coordinates, Metrics VOs
Domain → ProjectRepository → declare port interface (create method)
Application → CreateProjectCommand → define DTO with validation
Application → CreateProjectUseCase → orchestrate validation + repository call
Infrastructure → FileSystemProjectAdapter → implement ProjectRepository port
Infrastructure → NestModule → configure providers, inject adapter
Infrastructure → ProjectController → expose POST /project endpoint
Infrastructure → Tests → integration tests for happy/error paths
