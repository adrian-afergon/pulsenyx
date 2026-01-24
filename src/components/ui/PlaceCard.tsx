import type { IPlace } from "@/domain/Place";
import { PlaceStatus } from "@/domain/PlaceStatus";
import styles from "./PlaceCard.module.css";

interface PlaceCardProps {
  place: IPlace;
}

/**
 * PlaceCard component - UI component for displaying a place
 * Semantic HTML article with accessible ARIA labels and status badges
 */
export function PlaceCard({ place }: PlaceCardProps) {
  const getStatusBadgeColor = (status: PlaceStatus): string => {
    switch (status) {
      case PlaceStatus.ACTIVE:
        return styles.statusActive;
      case PlaceStatus.WARNING:
        return styles.statusWarning;
      case PlaceStatus.INACTIVE:
        return styles.statusInactive;
      default:
        return styles.statusInactive;
    }
  };

  const getStatusLabel = (status: PlaceStatus): string => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <article className={styles.card} aria-label={`${place.name} place card`} role="article">
      {/* Header with title and status badge */}
      <div className={styles.header}>
        <h2 className={styles.title}>{place.name}</h2>
        <span
          className={`${styles.statusBadge} ${getStatusBadgeColor(place.status)}`}
          aria-label={`Status: ${getStatusLabel(place.status)}`}
          role="status"
        >
          {getStatusLabel(place.status)}
        </span>
      </div>

      {/* Description */}
      <p className={styles.description}>{place.description}</p>

      {/* Coordinates section */}
      <section className={styles.coordinates} aria-label="Location coordinates">
        <div className={styles.coordinateItem}>
          <span className={styles.coordinateLabel}>Latitude:</span>
          <span
            className={styles.coordinateValue}
            aria-label={`Latitude ${place.coordinates.latitude}`}
          >
            {place.coordinates.latitude.toFixed(4)}°
          </span>
        </div>
        <div className={styles.coordinateItem}>
          <span className={styles.coordinateLabel}>Longitude:</span>
          <span
            className={styles.coordinateValue}
            aria-label={`Longitude ${place.coordinates.longitude}`}
          >
            {place.coordinates.longitude.toFixed(4)}°
          </span>
        </div>
      </section>
    </article>
  );
}
