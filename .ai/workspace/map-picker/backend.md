# Map Picker - Backend Plan

## Summary
> Frontend-only enhancement to replace manual lat/lng input with map-based
> selection. Backend contracts remain unchanged.

## Checklist
- [x] No changes required | Context: Server Actions already accept `latitude`
  and `longitude` as numbers | AC: Existing API contract preserved

## Plan
**No backend changes required.**

The Server Action's input schema already accepts:
- `latitude: number`
- `longitude: number`

The map picker is a pure UI enhancement that submits the same data types
through the existing contract. No modifications to Domain, Application, or
Infrastructure layers are necessary.
