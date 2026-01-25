# Fix Map Rendering - Frontend Plan

## Summary
> Fix Leaflet map tile rendering by importing required CSS. Tiles currently
> appear broken/jumbled because Leaflet CSS is missing, preventing proper
> positioning of map chunks.

## Checklist
- [x] Import Leaflet CSS in MapView component | Context: Leaflet requires
  its CSS to position tiles correctly; without it tiles stack/jumble | AC:
  `import "leaflet/dist/leaflet.css"` added to MapView.tsx
- [x] Verify map renders with proper tiles | Context: CSS import should
  resolve broken chunks issue | AC: Map displays OpenStreetMap tiles in
  correct grid layout
- [x] Test marker icon display | Context: Icon fix workaround already exists
  but verify after CSS import | AC: Marker icon and shadow render correctly
- [x] Validate responsive behavior | Context: Container uses 100% width and
  400px height | AC: Map fits container on mobile/desktop without overflow

## Plan
Infrastructure → Adapter → import leaflet/dist/leaflet.css in MapView.tsx
UI → Component → verify MapContainer renders tiles correctly
UI → Component → test marker positioning and popup interaction
UI → Component → check responsive layout in PlaceDetailsView grid

## Investigation Results

### Root Cause
**Missing CSS Import**: `MapView.tsx` imports Leaflet JS but not CSS.

### Files Analyzed
- `src/components/dashboard/MapView.tsx` (component)
- `src/components/dashboard/MapView.module.css` (styling)
- `src/components/dashboard/PlaceDetailsView.tsx` (parent with dynamic import)
- `src/app/layout.tsx` (global layout)
- `src/app/globals.css` (global styles)

### Current State
✅ SSR disabled via `dynamic(() => import(...), { ssr: false })`
✅ Container has explicit height: `400px`
✅ Leaflet v1.9.4 installed
✅ Marker icon fix workaround implemented
❌ **Leaflet CSS not imported**

### Solution
Add to `MapView.tsx` (after line 4):
```typescript
import "leaflet/dist/leaflet.css";
```

This ensures Leaflet's default styles for `.leaflet-container`, 
`.leaflet-tile`, and `.leaflet-marker-icon` are loaded, allowing proper
tile positioning and marker rendering.

### Why This Works
Leaflet CSS defines critical layout rules:
- `.leaflet-container` establishes positioning context
- `.leaflet-tile` positions individual map tiles in grid
- `.leaflet-marker-icon` positions markers with correct offsets

Without these rules, tiles render as stacked block elements instead of
positioned grid cells, causing the "chunks not understandable" issue.

## Testing Strategy
1. **Visual Test**: Open PlaceDetailsView, verify tiles display in grid
2. **Interaction Test**: Pan/zoom map, verify tiles load dynamically
3. **Marker Test**: Click marker, verify popup appears
4. **Responsive Test**: Resize viewport, verify map scales correctly

## Architecture Notes
- **Layer**: Infrastructure (Adapter for Leaflet library)
- **Dependency**: CSS import is infrastructure concern, not domain logic
- **Isolation**: CSS scoped to Leaflet component via side-effect import
- **Testability**: Visual regression test recommended (not unit testable)
