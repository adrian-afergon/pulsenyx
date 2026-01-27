# Fix 400 Bad Request - Overview

## Summary
The `HttpAnalyzesService` is sending a request body that does not match the `CreateProjectCommand` DTO expected by the `ProjectController`, resulting in a 400 Bad Request. Specifically, property names are mismatched (`placeName` vs `name`), and `placeId` is sent but not expected. Additionally, empty metrics should be validated on the client side.

## Slices
| # | Slice | User Value | Status | Dependencies |
|---|-------|------------|--------|--------------|
| 1 | fix-contract-mismatch | Resolves 400 error by aligning frontend request with backend contract | pending | - |

## Architecture Notes
- **Frontend**: 
    - Rename `placeName` -> `name`
    - Rename `placeDescription` -> `description`
    - Remove `placeId`
    - Validate `metrics` is not empty before sending request; return `AnalyzesValidationError`.
- **Backend**:
    - Improve error logging/messages in `ProjectController` to clearly indicate *which* validation failed (e.g. "missing property 'name'", "metrics cannot be empty").
