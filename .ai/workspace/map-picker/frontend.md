# Map Picker - Frontend Plan

## Summary
> Replace manual lat/lng inputs with interactive map picker. Users click
> map to set ONE marker, updating form coordinates in real-time.

## Checklist
- [x] Create LocationPicker component | Context: reusable map interaction | AC: accepts value/onChange props, renders map with click handler
- [x] Implement MapClickHandler | Context: encapsulates click event logic | AC: places single marker on click, calls onChange with coordinates
- [x] Add Coordinates display | Context: show selected coords to user | AC: renders formatted lat/lng below map when marker placed
- [x] Integrate LocationPicker into CreatePlaceForm | Context: replace manual inputs | AC: form state updates when map clicked, validation still works
- [x] Style LocationPicker container | Context: consistent UI/layout | AC: map height 400px, responsive, maintains aspect ratio
- [x] Add visual feedback | Context: UX improvement | AC: map cursor changes to crosshair, marker icon consistent with MapView
- [x] Handle edge cases | Context: robustness | AC: works without initial coords, clears marker on form reset
- [x] Test map interaction | Context: verify behavior | AC: clicking map updates form, submit uses map coords, validation enforced

## Plan

### Domain Layer
`Coordinates` Value Object → already exists with validation

### Infrastructure Layer
`LocationPicker` (src/components/ui/LocationPicker.tsx)
  → Client component with dynamic import wrapper
  → Props: `value: Coordinates | null`, `onChange: (coords: Coordinates) => void`
  → Renders MapContainer with TileLayer
  → Uses Leaflet icon fix from MapView

`MapClickHandler` (internal to LocationPicker)
  → useMapEvents hook → capture 'click' event
  → Extract LatLng → create Coordinates → call onChange
  → Return null (event handler component)

### UI Layer
`CreatePlaceForm` (src/components/dashboard/CreatePlaceForm.tsx)
  → Remove manual lat/lng inputs (lines 158-199)
  → Add LocationPicker between description and visibility
  → Parse formData.latitude/longitude as Coordinates | null
  → onChange creates Coordinates → stores lat/lng as strings
  → Display selected coords as read-only text below map
  → Maintain existing validation in handleSubmit

### Styles
`LocationPicker.module.css`
  → .container: position relative, height 400px
  → .mapContainer: width 100%, height 100%, border-radius 8px
  → .coordinates: margin-top 8px, font-size 14px, color gray
  → .mapWrapper: cursor crosshair on hover

`CreatePlaceForm.module.css`
  → Update .formGroup for map section
  → Add spacing between map and visibility selector
