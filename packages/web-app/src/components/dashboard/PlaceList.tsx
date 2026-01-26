"use client";

import { useEffect, useState } from "react";
import { PlaceGrid } from "@/components/ui/PlaceGrid";
import type { ToastMessage } from "@/components/ui/Toast";
import { usePlaces } from "@/infrastructure/swr/usePlaces";
import styles from "./PlaceList.module.css";

interface PlaceListProps {
  onError?: (toast: ToastMessage) => void;
}

/**
 * PlaceList Component
 * Displays user's places fetched via SWR
 * Handles loading and error states
 */
export function PlaceList({ onError }: PlaceListProps) {
  const { places, isLoading, error } = usePlaces();
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    if (error && !showError) {
      setShowError(true);
      const errorToast: ToastMessage = {
        id: `error-${Date.now()}`,
        type: "error",
        message: error || "Failed to load places",
      };
      onError?.(errorToast);
    }
  }, [error, showError, onError]);

  return (
    <div className={styles.container}>
      <PlaceGrid places={places} isLoading={isLoading} error={error} basePath="/dashboard" />
    </div>
  );
}
