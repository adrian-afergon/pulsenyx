# Dashboard & Places Migration - Overview

## Summary
Create a private "Dashboard" area for authenticated users to manage "Places". Migrate existing mock Place data to PostgreSQL, enabling full CRUD operations with visibility settings (Public/Private).

## Slices (in implementation order)
| # | Slice | User Value | Status | Dependencies |
|---|-------|------------|--------|--------------|
| 1 | slice-1-migration-and-read | Users see real data from DB instead of mocks. | done | - |
| 2 | slice-2-dashboard-creation | Auth users can access Dashboard and create new Places. | done | slice-1 |

## Architecture Notes
- **Domain**: Update `Place` entity to include `visibility` (Public/Private).
- **DB**: Add `Place` model to Prisma schema with relation to `User` (owner).
- **Migration**: Create a seed script or migration to move `MockPlaceAdapter` data to DB (defaulting to Public visibility).
- **Auth**: Protect Dashboard routes using NextAuth session checks.
- **UI**: New Dashboard layout, reusing existing UI components where possible.
