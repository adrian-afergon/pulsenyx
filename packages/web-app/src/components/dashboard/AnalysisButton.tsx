"use client";

import styles from "./AnalysisButton.module.css";

interface AnalysisButtonProps {
  onTrigger: () => void;
  isLoading: boolean;
  disabled?: boolean;
}

/**
 * AnalysisButton Component
 * Reusable button trigger for running project analysis
 * Shows spinner when loading, disabled during execution
 * Accessibility: aria-busy, aria-label for screen readers
 */
export function AnalysisButton({ onTrigger, isLoading, disabled = false }: AnalysisButtonProps) {
  return (
    <button
      type="button"
      className={styles.button}
      onClick={onTrigger}
      disabled={isLoading || disabled}
      aria-busy={isLoading}
      aria-label="Run project analysis"
    >
      {isLoading ? (
        <>
          <span className={styles.spinner} aria-hidden="true" />
          <span className={styles.text}>Running Analysis...</span>
        </>
      ) : (
        <span className={styles.text}>Run Analysis</span>
      )}
    </button>
  );
}
