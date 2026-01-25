# Slice 1: Migration and Read - Frontend Plan

## Summary
> Update frontend Place domain model to include visibility field and verify
> existing UI components handle the new data structure correctly.

## Checklist
- [x] Add visibility value object | Context: Domain must mirror backend
       structure | AC: PlaceVisibility enum defined with Public/Private values
- [x] Update Place entity with visibility | Context: Observatory page uses
       Place.create() | AC: Place interface and class include readonly
       visibility property with tests
- [x] Update ApiPlaceAdapter DTO | Context: API response now includes
       visibility | AC: PlaceDTO interface includes visibility field;
       Observatory page maps it correctly

## Plan
Domain → PlaceVisibility → create enum (Public/Private)
Domain → Place → add visibility: PlaceVisibility property
Domain → Place → update constructor + create() + tests
Infrastructure → ApiPlaceAdapter → update PlaceDTO interface
Infrastructure → ApiPlaceAdapter → handle visibility in response mapping
UI → Observatory → verify Place.create() includes visibility mapping
UI → PlaceCard → (optional) add visibility badge if Public/Private display
     needed

## Notes
- Keep changes minimal: this slice verifies compatibility with backend
- PlaceCard currently shows status badge; visibility badge can be added in
  future slice if dashboard requires it
- No breaking changes to existing UI components expected
