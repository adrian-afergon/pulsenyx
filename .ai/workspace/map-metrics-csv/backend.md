# Map Metrics CSV - Backend Plan

## Summary
> Verify analyzes package contract for `Record<string, number | string>` and 
> enhance validation to gracefully reject malformed metrics data.

## Checklist
- [x] Review Metrics VO validation | Context: currently only checks object type | AC: understand current validation coverage
- [x] Add empty object validation | Context: empty `{}` passes but provides no value | AC: InvalidMetricsError when metrics has no keys
- [x] Add nested object/array validation | Context: contract specifies flat Record | AC: InvalidMetricsError when values are objects/arrays
- [x] Add null/undefined value validation | Context: values must be string|number | AC: InvalidMetricsError when values are null/undefined
- [x] Enhance InvalidMetricsError messages | Context: generic error not helpful | AC: specific message indicates validation failure reason
- [x] Add unit tests for Metrics validation | Context: no domain-level tests exist | AC: test coverage for all edge cases (empty, nested, null, invalid)
- [x] Update integration tests | Context: current tests use valid data only | AC: test invalid metrics scenarios return proper errors
- [x] Document contract in CreateProjectCommand | Context: implicit contract not documented | AC: JSDoc explains expected metrics structure

## Plan
Domain → Metrics VO → enhance create() validation logic ✓
Domain → Metrics VO → add private validation helpers ✓
Domain → ProjectError → update InvalidMetricsError constructor signature ✓ (already supported)
Domain → __tests__/Metrics.test.ts → create unit test file ✓
Application → integration.test.ts → add invalid metrics test cases ✓
Application → CreateProjectCommand.ts → add JSDoc documentation ✓
