# Analyzes Integration - Backend Plan

## Summary
> Integrate analyzes service into CreatePlaceUseCase to create analysis
> projects after metrics are obtained, with failure status handling.

## Checklist
- [x] Add ANALYSIS_FAILED to PlaceStatus enum | Context: need failure
  state when analyzes service call fails | AC: enum has ANALYSIS_FAILED
- [x] Define AnalyzesService port in domain/ports | Context: hexagonal
  boundary for analyzes operations | AC: interface with createProject
  method returning Either<Error, void>
- [x] Implement HttpAnalyzesService adapter | Context: HTTP client for
  analyzes service | AC: calls POST /project, handles network errors,
  timeout after 15s
- [x] Add ANALYZES_SERVICE_URL to env config | Context: service
  location configuration | AC: added to .env with default port 3001
- [x] Inject AnalyzesService into CreatePlaceUseCase | Context:
  dependency injection for hexagonal architecture | AC: constructor
  accepts analyzesService parameter
- [x] Call analyzesService.createProject after metrics | Context:
  trigger analysis after metrics obtained | AC: calls service with
  place data, metrics parsed from CSV
- [x] Handle analyzes service failure | Context: graceful degradation
  on analysis failure | AC: on error, place status set to
  ANALYSIS_FAILED, place saved, error not propagated to caller
- [x] Export AnalyzesService in domain/ports/index | Context: clean
  import paths | AC: port exported from index file

## Plan
Domain → PlaceStatus → add ANALYSIS_FAILED = "ANALYSIS_FAILED"
Domain → ports/AnalyzesService → define interface with createProject
Infrastructure → HttpAnalyzesService → implement with fetch+timeout
Infrastructure → .env → add ANALYZES_SERVICE_URL=http://localhost:3001
Application → CreatePlaceUseCase → inject analyzesService parameter
Application → CreatePlaceUseCase → call service after line 63
Application → CreatePlaceUseCase → handle Left, update status, save
Domain → ports/index → export AnalyzesService type

