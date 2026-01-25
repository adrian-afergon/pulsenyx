# Filter Public Places in Observatory - Overview

## Summary
Limit the Observatory page to display only "PUBLIC" places. This ensures private user data remains private while maintaining SEO visibility for public content.

## Slices (in implementation order)
| # | Slice | User Value | Status | Dependencies |
|---|-------|------------|--------|--------------|
| 1 | filter-public-places | Observatory shows only public content. | pending | - |

## Architecture Notes
- **Repository**: Add `getPublicPlaces()` method to `PlaceRepository` interface.
- **Adapter**: Implement `getPublicPlaces()` in `PrismaPlaceAdapter` using a `where: { visibility: 'PUBLIC' }` filter.
- **API**: Update `/api/places` endpoint to use the new repository method instead of `getAll()`.
- **Frontend**: No changes required (consumes the API).
- **SEO**: Since the page is server-rendered and content is filtered at the source, search engines will only see public content, which is the desired outcome.
