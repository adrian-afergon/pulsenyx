import type { Metadata } from "next";
import { PlaceGrid } from "@/components/ui/PlaceGrid";
import { Coordinates } from "@/domain/Coordinates";
import { Place } from "@/domain/Place";
import type { PlaceStatus } from "@/domain/PlaceStatus";
import type { PlaceVisibility } from "@/domain/PlaceVisibility";
import { getPlacesFromApi } from "@/infrastructure/adapters/ApiPlaceAdapter";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Observatory - Pulsenyx",
  description:
    "Discover and explore places of interest. A real-time monitoring observatory showcasing the evolutionary architecture of Pulsenyx.",
  openGraph: {
    title: "Observatory - Pulsenyx",
    description: "Discover and explore places of interest. A real-time monitoring observatory.",
    type: "website",
    url: "http://localhost:3000/observatory",
  },
};

/**
 * Observatory page - Server Component
 * Fetches places from API and renders the observatory with PlaceGrid
 */
export default async function ObservatoryPage() {
  let places: Place[] = [];
  let error: string | null = null;

  const result = await getPlacesFromApi();

  if (result.isLeft()) {
    error = result.value.message;
  } else {
    const placeDtos = result.value;
    places = placeDtos.map((dto) =>
      Place.create(
        dto.id,
        dto.name,
        dto.description,
        dto.status as PlaceStatus,
        Coordinates.create(dto.coordinates.latitude, dto.coordinates.longitude),
        dto.visibility as PlaceVisibility
      )
    );
  }

  return (
    <main className={styles.main}>
      <section className={styles.hero} aria-label="Observatory introduction">
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>Observatory</h1>
          <p className={styles.heroDescription}>
            Real-time monitoring and exploration of places. Discover locations across the world
            through our scientific observatory interface.
          </p>
        </div>
      </section>

      <section className={styles.content} aria-label="Places grid">
        <div className={styles.contentWrapper}>
          <PlaceGrid places={places} error={error} />
        </div>
      </section>
    </main>
  );
}
