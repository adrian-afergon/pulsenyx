# Clickable Place Card - Frontend Plan

## Summary
> Make PlaceCard clickable to navigate to place details page. Maintains
> component reusability by accepting navigation prop while preserving UI layer
> separation from routing logic.

## Checklist
- [x] Update PlaceCard to accept optional href prop | Context: Enable navigation
  without hardcoding routes in UI component | AC: PlaceCard accepts href?: string
  and wraps content in Link when provided
- [x] Add CSS module styles for Link wrapper | Context: Preserve card layout and
  hover states | AC: Link displays as block, inherits card styles, maintains
  accessibility focus states
- [x] Update PlaceGrid to accept basePath prop | Context: Allow parent to control
  navigation destination | AC: PlaceGrid accepts basePath?: string and constructs
  href for each PlaceCard
- [x] Pass basePath to PlaceGrid from PlaceList | Context: Dashboard needs to
  navigate to /dashboard/:id | AC: PlaceList passes basePath="/dashboard"
- [x] Add keyboard navigation accessibility | Context: Ensure card is fully
  accessible via keyboard | AC: Link receives focus, Enter/Space trigger
  navigation, focus-visible styles applied

## Plan
UI → PlaceCard → Accept href prop, wrap in next/link
UI → PlaceCard.module.css → Add link wrapper styles (block, no underline)
UI → PlaceGrid → Accept basePath, compute href per place
Infrastructure → PlaceList → Pass basePath="/dashboard" to PlaceGrid
UI → PlaceCard → Ensure ARIA labels remain on article, not moved to link
