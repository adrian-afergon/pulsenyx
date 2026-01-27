import type { IPlace } from "../../domain/Place";
import { PlaceCard } from "./PlaceCard";
import styles from "./PlaceGrid.module.css";

interface PlaceGridProps {
  places: IPlace[];
  isLoading?: boolean;
  error?: string | null;
  basePath?: string;
}

/**
 * PlaceGrid component - UI component for displaying a responsive grid of places
 * Handles loading and error states with semantic HTML and accessibility
 * Supports optional navigation via basePath prop
 */
export function PlaceGrid({ places, isLoading = false, error = null, basePath }: PlaceGridProps) {
  if (error) {
    return (
      <div
        className={styles.errorContainer}
        role="alert"
        aria-live="polite"
        aria-label="Error loading places"
      >
        <h2 className={styles.errorTitle}>Unable to Load Places</h2>
        <p className={styles.errorMessage}>{error}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div
        className={styles.loadingContainer}
        role="status"
        aria-busy="true"
        aria-label="Loading places"
      >
        <div className={styles.skeleton}>
          <div className={styles.skeletonLine} />
          <div className={styles.skeletonLine} />
          <div className={styles.skeletonLine} />
        </div>
        <p className={styles.loadingText}>Loading places...</p>
      </div>
    );
  }

  if (places.length === 0) {
    return (
      <div className={styles.emptyContainer} role="status" aria-label="No places available">
        <p className={styles.emptyMessage}>No places available at this time.</p>
      </div>
    );
  }

  return (
    <div className={styles.grid} role="list" aria-label={`Grid of ${places.length} places`}>
      {places.map((place) => (
        <div key={place.id} role="listitem">
          <PlaceCard place={place} href={basePath ? `${basePath}/${place.id}` : undefined} />
        </div>
      ))}
    </div>
  );
}
