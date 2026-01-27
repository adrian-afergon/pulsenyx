# Analysis Observability - Backend Plan

## Summary
Add structured logging to trace analysis flow from API to Python process,
enabling diagnosis of validation errors in the analysis pipeline.

## Checklist
- [x] Add Logger to ProjectController | Context: capture HTTP layer errors and
  requests | AC: logs include request id, projectId, error types, timestamps
- [x] Add Logger to AnalyzeProjectUseCase | Context: track orchestration flow
  and domain errors | AC: logs show use case entry/exit, validation results
- [x] Add Logger to PythonAnalysisAdapter | Context: capture subprocess I/O
  and exit codes | AC: logs include stdout/stderr, exit code, timeout events
- [x] Reproduce validation error | Context: trigger analysis endpoint with
  existing project | AC: logs reveal exact failure point and error payload
- [x] Analyze logs to identify root cause | Context: examine Python output vs
  expected format | AC: document mismatch between Python JSON and Analysis VO
- [x] Fix validation error | Context: align Python output or Analysis.fromPython
  validation | AC: analysis completes successfully with valid output
- [x] Add integration test | Context: verify end-to-end analysis flow | AC:
  test covers happy path and validation error scenarios
- [x] Update error handling | Context: improve error messages with context |
  AC: errors include original Python output for debugging

## Plan
Infrastructure → ProjectController → inject Logger (NestJS)
Infrastructure → ProjectController → log requests/responses/errors
Application → AnalyzeProjectUseCase → inject Logger
Application → AnalyzeProjectUseCase → log orchestration steps
Infrastructure → PythonAnalysisAdapter → inject Logger
Infrastructure → PythonAnalysisAdapter → log process spawn/stdout/stderr/exit
Domain → Analysis.fromPythonOutput → enhance error with raw input
Infrastructure → AnalyzesModule → provide Logger singleton
Test → integration.test.ts → add AnalyzeProject test cases
