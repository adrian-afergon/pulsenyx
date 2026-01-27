# Map Metrics CSV to Record - Overview

## Summary
The `HttpAnalyzesService` currently sends raw CSV strings for metrics, but the `ProjectController` expects a structured JSON Record. This task implements the necessary data transformation in the frontend adapter and enhances validation in the backend.

## Slices
| # | Slice | User Value | Status | Dependencies |
|---|-------|------------|--------|--------------|
| 1 | map-metrics | Correct data structure propagation and validation | pending | - |

## Architecture Notes
- **Frontend**: A private `parseMetricsCsv` method will be added to `HttpAnalyzesService` to transform "Header + Multiple Rows" CSV strings into `Record<string, number|string>`. Numeric values will be auto-converted.
- **Backend**: While the contract remains the same, validation will be strengthened to strictly enforce the `Record<string, number|string>` type and reject malformed inputs (like raw strings).
