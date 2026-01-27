# Fix 400 Bad Request - Backend Plan

## Summary
> Fix property name mismatch between HttpAnalyzesService and ProjectController
> causing 400 Bad Request errors during project creation.

## Checklist
- [x] Fix property mapping in HttpAnalyzesService | Context: sends
  `placeName/placeDescription` but Controller expects `name/description` |
  AC: HTTP body matches CreateProjectCommand interface
- [x] Remove unused placeId from request body | Context: not part of
  CreateProjectCommand schema | AC: placeId field not sent to backend
- [x] Add empty metrics validation in HttpAnalyzesService | Context:
  parseMetricsCsv returns {} for header-only/empty CSV, violates Metrics
  domain rule requiring >=1 key-value pair | AC: return Left(error) when
  metrics empty
- [x] Enhance 400 error response with validation details | Context: current
  BadRequestException only returns message, hard to debug | AC: error
  response includes specific validation failure reason
- [x] Add integration test for empty metrics scenario | Context: ensure empty
  CSV is caught before HTTP call | AC: test verifies Left(error) returned
- [x] Update HttpAnalyzesService tests | Context: reflect new property names
  and empty metrics validation | AC: all tests pass with updated assertions

## Plan
Infrastructure → HttpAnalyzesService → fix request body mapping
Infrastructure → HttpAnalyzesService → validate metrics before HTTP call
Infrastructure → ProjectController → enhance error response details
Infrastructure → Tests → add empty metrics test case
Infrastructure → Tests → update existing test assertions
