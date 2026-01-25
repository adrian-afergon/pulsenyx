# Filter Public Places - Frontend Plan

## Summary
> Verify Observatory page correctly displays only public places after backend
> filtering is implemented. No frontend logic changes required—backend filters
> at API layer.

## Checklist
- [x] Review ObservatoryPage data flow | Context: Backend now filters to public only in API | AC: Confirm page receives only public places from `/api/places`
- [x] Verify PlaceCard rendering | Context: All places now public, visibility badge removed from UI | AC: Cards display name, description, status, coordinates without visibility indicator
- [x] Validate error handling | Context: API contract unchanged (Either<Error, PlaceDTO[]>) | AC: Error states display correctly if API fails
- [x] Remove unused visibility imports | Context: ObservatoryPage imports PlaceVisibility but may not need it | AC: Clean up unused imports if visibility defaulting is unnecessary
- [x] Test Observatory page rendering | Context: Ensure no regression after backend changes | AC: Page loads, displays public places, handles errors gracefully

## Plan
Infrastructure → ApiPlaceAdapter → verify PlaceDTO includes visibility field
Infrastructure → ApiPlaceAdapter → confirm response structure unchanged
Application → ObservatoryPage → validate Place.create() handles public places
Application → ObservatoryPage → remove visibility defaulting if backend guarantees public
UI → PlaceCard → confirm no visibility badge displayed (already absent)
Infrastructure → API route → verify backend filters correctly (smoke test)
