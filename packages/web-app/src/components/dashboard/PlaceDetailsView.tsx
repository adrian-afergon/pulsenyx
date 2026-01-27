"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import type { PlaceDTO } from "@/domain/types";
import { useProjectAnalysis } from "@/infrastructure/swr/useProjectAnalysis";
import { AnalysisButton } from "./AnalysisButton";
import { AnalysisResults } from "./AnalysisResults";
import { MetricsTable } from "./MetricsTable";
import styles from "./PlaceDetailsView.module.css";

// Dynamically import MapView to avoid SSR issues with Leaflet
const MapView = dynamic(() => import("./MapView").then((mod) => ({ default: mod.MapView })), {
  ssr: false,
  loading: () => <div className={styles.mapLoader}>Loading map...</div>,
});

interface PlaceDetailsViewProps {
  place: PlaceDTO;
}

/**
 * PlaceDetailsView Component
 * Orchestrates the layout of place details including name, description, map, metrics, and analysis
 * Uses CSS Grid for responsive layout (2 columns on desktop, 1 on mobile)
 */
export function PlaceDetailsView({ place }: PlaceDetailsViewProps) {
  const { trigger, isMutating, data, error } = useProjectAnalysis(place.id);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleRunAnalysis = useCallback(async () => {
    try {
      await trigger();
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to run analysis";
      setToastMessage(errorMsg);
      // Auto-dismiss toast after 3 seconds
      setTimeout(() => setToastMessage(null), 3000);
    }
  }, [trigger]);

  return (
    <article className={styles.container}>
      {/* Toast notification for errors */}
      {toastMessage && (
        <div className={styles.toast} role="alert" aria-live="polite">
          <span className={styles.toastContent}>{toastMessage}</span>
        </div>
      )}

      {/* Header Section */}
      <header className={styles.header}>
        <h1 className={styles.title}>{place.name}</h1>
        <div className={styles.metadata}>
          <span className={styles.status}>{place.status}</span>
          <span className={styles.visibility}>{place.visibility}</span>
        </div>
        <p className={styles.description}>{place.description}</p>
      </header>

      {/* Main Content Grid */}
      <div className={styles.grid}>
        {/* Map Section */}
        <section className={styles.mapSection}>
          <h2 className={styles.sectionTitle}>Location</h2>
          <MapView coordinates={place.coordinates} placeName={place.name} />
        </section>

        {/* Metrics Section */}
        <section className={styles.metricsSection}>
          <h2 className={styles.sectionTitle}>Metrics</h2>
          <MetricsTable metricsData={place.metricsData} />
        </section>
      </div>

      {/* Analysis Section */}
      <section className={styles.analysisSection}>
        <h2 className={styles.sectionTitle}>Project Analysis</h2>
        <AnalysisButton onTrigger={handleRunAnalysis} isLoading={isMutating} />
        <AnalysisResults result={data} error={error} />
      </section>
    </article>
  );
}
