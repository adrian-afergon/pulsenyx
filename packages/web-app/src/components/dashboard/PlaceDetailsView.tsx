"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import type { PlaceDTO } from "@/domain/types";
import { useProjectAnalysis } from "@/infrastructure/swr/useProjectAnalysis";
import type { ToastMessage } from "../ui/Toast";
import { Toast } from "../ui/Toast";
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
 * Maps error name to user-friendly messages
 */
function getErrorMessage(errorName: string | null): string | null {
  if (!errorName) return null;

  const errorMap: Record<string, string> = {
    AnalyzesValidationError: "Invalid request, check inputs",
    AnalyzesServerError: "Server error, try again later",
    AnalyzesTimeout: "Request timed out, retry",
    AnalyzesNetworkError: "Network issue, check connection",
  };

  return errorMap[errorName] || null;
}

/**
 * PlaceDetailsView Component
 * Orchestrates the layout of place details including name, description, map, metrics, and analysis
 * Uses CSS Grid for responsive layout (2 columns on desktop, 1 on mobile)
 */
export function PlaceDetailsView({ place }: PlaceDetailsViewProps) {
  const { trigger, isMutating, data, error } = useProjectAnalysis(place.id);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Show error toast when analysis error occurs
  useEffect(() => {
    if (error) {
      const userMessage = getErrorMessage(error.name) || error.message;
      setToast({
        id: `analysis-error-${Date.now()}`,
        type: "error",
        message: userMessage,
      });
    }
  }, [error]);

  const handleRunAnalysis = useCallback(async () => {
    try {
      await trigger();
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to run analysis";
      setToast({
        id: `analysis-error-${Date.now()}`,
        type: "error",
        message: errorMsg,
      });
    }
  }, [trigger]);

  return (
    <article className={styles.container}>
      {/* Toast notification for errors */}
      <Toast toast={toast} />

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
        {isMutating && (
          <p className={styles.processingMessage}>Processing may take up to 3 minutes</p>
        )}
        <AnalysisResults result={data} error={error} />
      </section>
    </article>
  );
}
