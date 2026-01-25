# Place Details Page - Frontend Plan

## Summary
> Build place details page at `/dashboard/[id]` with Leaflet map marker,
> CSV metrics table, and place information display using Server Components.

## Checklist
- [x] Add `react-leaflet` + `leaflet` dependencies | Context: Leaflet requires
  React wrapper for Next.js compatibility | AC: `npm install` completes, types
  available
- [x] Create `MapView` client component | Context: Leaflet requires window
  object, must lazy-load to avoid SSR errors | AC: renders MapContainer with
  marker at coordinates, handles loading state
- [x] Create `MetricsTable` component | Context: parse and display CSV data
  from metricsData string | AC: renders table with headers from first row,
  handles null/empty data gracefully
- [x] Create `PlaceDetailsView` component | Context: orchestrate layout of
  name, description, map, and metrics | AC: responsive grid layout, all
  sections visible
- [x] Create page at `src/app/dashboard/[id]/page.tsx` | Context: Server
  Component fetches data via server action | AC: calls getPlaceById,
  serializes result, passes to view
- [x] Add error boundary for page | Context: handle not found and
  unauthorized errors | AC: displays user-friendly message, redirect
  option to dashboard
- [x] Write tests for `MetricsTable` | Context: validate CSV parsing logic
  and edge cases | AC: covers valid CSV, empty data, malformed rows
- [x] Write tests for `PlaceDetailsView` | Context: verify component
  composition and props | AC: mocks child components, validates rendering

## Plan
Infrastructure → Dependencies → npm install react-leaflet leaflet
Infrastructure → Dependencies → npm install -D @types/leaflet
UI → MapView → dynamic import with ssr:false, wrap MapContainer
UI → MapView → accept coords prop, render TileLayer + Marker
UI → MetricsTable → parse csvData.split('\n'), map to <tr>/<td>
UI → MetricsTable → extract headers from first row, style with CSS Modules
UI → PlaceDetailsView → compose Header + MapView + MetricsTable sections
UI → PlaceDetailsView → use CSS Grid for responsive layout (2col desktop)
Application → Page → async function, call getPlaceById(params.id, userId)
Application → Page → handle left(error) → redirect or error UI
Application → Page → handle right(place) → render PlaceDetailsView
Application → ErrorBoundary → catch AuthError → "Unauthorized Access"
Application → ErrorBoundary → catch NotFoundError → "Place Not Found"
Test → MetricsTable.test → Given: valid CSV → Then: renders table rows
Test → MetricsTable.test → Given: empty string → Then: shows "No data"
Test → PlaceDetailsView.test → Given: place DTO → Then: passes coords to Map
