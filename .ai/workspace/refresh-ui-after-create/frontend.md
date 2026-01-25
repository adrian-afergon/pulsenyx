# Refresh UI After Create - Frontend Plan

## Summary
> Trigger SWR cache invalidation in CreatePlaceForm after successful place
> creation to refresh PlaceList without manual page reload.

## Checklist
- [ ] Import mutate from SWR in CreatePlaceForm | Context: need global mutate
  to invalidate "user-places" cache | AC: import statement added
- [ ] Call mutate("user-places") after successful creation | Context: SWR
  cache must revalidate to show new place | AC: new place appears in list
  immediately after toast
- [ ] Verify mutate triggers before form reset | Context: timing matters for
  UX consistency | AC: list updates then form clears
- [ ] Test error path does NOT trigger mutate | Context: failed creation
  should not invalidate valid cache | AC: list unchanged on error

## Plan
```
Infrastructure → usePlaces hook → Already exposes mutate (no change)
UI → CreatePlaceForm → Import mutate from "swr"
UI → CreatePlaceForm → Call mutate("user-places") after line 87
UI → CreatePlaceForm → Ensure async mutate completes before reset
```

### Implementation Notes
- Use `mutate("user-places")` NOT `mutate()` from hook (global cache key)
- Place call between success toast (line 87) and form reset (line 90)
- Optional: Add `{ revalidate: true }` option for immediate refetch
- No changes needed in PlaceList - SWR auto-updates on cache invalidation

### Files Modified
- `src/components/dashboard/CreatePlaceForm.tsx` (add import + mutate call)

### Acceptance Criteria
Given user submits valid place form
When createPlace succeeds
Then new place appears in PlaceList within 1 second
And success toast shows
And form fields clear
