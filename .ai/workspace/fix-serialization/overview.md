# Fix Serialization - Overview

## Summary
Fix the "only plain objects" error when passing Server Action results to Client Components. The error occurs because `Either` (Left/Right) and `Place` are class instances, which Next.js cannot serialize across the server/client boundary.

## Slices (in implementation order)
| # | Slice | User Value | Status | Dependencies |
|---|-------|------------|--------|--------------|
| 1 | fix-serialization | Dashboard loads without errors. | pending | - |

## Architecture Notes
- **Problem**: Next.js Server Actions return class instances (`Either`, `Place`), but Client Components (via SWR) expect plain JSON.
- **Solution**:
    1. Create a `Serializer` utility in Infrastructure to convert `Either<Error, T>` to a plain JSON object format (e.g., `{ success: boolean, data?: T, error?: string }`).
    2. Convert domain entities (`Place`) to DTOs (plain objects) before returning.
    3. Update Server Actions to return this plain format.
    4. Update SWR hooks to consume the plain format and reconstruct `Either` or use the data directly.
- **Alternative**: Add `toJSON()` methods to classes? No, simpler to just map to a DTO at the boundary.
- **Decision**: Introduce a `ServerActionResult<T>` type and a helper to serialize `Either`.
