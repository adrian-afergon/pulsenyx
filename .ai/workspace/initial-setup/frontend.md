# Pulsenyx Initial Setup - Frontend Plan

## Summary
> Build Observatory landing page with PlaceGrid/PlaceCard components using
> Next.js App Router, integrating with backend PlaceService via API route.

## Checklist
- [x] Setup Next.js with TypeScript, Tailwind, Biome | Context: Project foundation | AC: next.config, tailwind.config, biome.json configured with scientific theme colors
- [x] Create directory structure | Context: Hexagonal Architecture frontend | AC: src/app/[locale], src/components/ui, src/components/features exist
- [x] Define Place domain types | Context: Frontend domain layer | AC: Place, PlaceStatus, Coordinates types match backend contract
- [x] Create PlaceCard component | Context: UI layer | AC: Semantic HTML article with accessible ARIA labels, status badges, CSS Modules styling
- [x] Create PlaceGrid component | Context: UI layer | AC: Responsive grid layout (1/2/3 cols), loading/error states, CSS Modules
- [x] Create Observatory page | Context: Application entry | AC: Server Component fetches from API route, renders metadata and PlaceGrid
- [x] Implement API integration adapter | Context: Infrastructure layer | AC: Fetch wrapper handles Either responses, maps to frontend types
- [x] Add SEO metadata | Context: Observatory page | AC: Static metadata with title, description, Open Graph tags

## Plan
Domain → Place types → define interface matching backend (id/name/description/status/coordinates)
UI → PlaceCard → render article with semantic HTML, status badge, coordinates
UI → PlaceGrid → render responsive grid with loading/error boundary
UI → CSS Modules → define scientific theme (slate-900/teal-500/white palette)
Infrastructure → API adapter → fetch /api/places, parse Either, map to Place[]
Application → Observatory page → Server Component calls API adapter, passes to PlaceGrid
Infrastructure → Next.js config → setup App Router with i18n-ready [locale] structure
Infrastructure → SEO → implement generateMetadata for Observatory page
